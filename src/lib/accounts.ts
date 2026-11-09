import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { findPlayer, hash as secretHash, rest, secretMatches } from "@/lib/ranking";

// Cuentas con correo (opcionales): el portal manda un código de 6 dígitos con
// Resend; al confirmarlo, el correo queda unido al jugador del ranking y el
// progreso se guarda en la nube para jugar en otro dispositivo. El juego nunca
// habla con la base de datos ni con Resend directamente.

export const CODE_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RESEND_SECONDS = 45;
const SENDER = "Firme por la Patria <no-responder@patriamilagrogame.com>";

const EMAIL = /^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$/;
export const cleanEmail = (raw: unknown) => (typeof raw === "string" ? raw.trim().toLowerCase() : "");
export const validEmail = (email: string) => email.length <= 254 && EMAIL.test(email);
export const validCode = (code: unknown): code is string => typeof code === "string" && /^\d{6}$/.test(code.trim());

const digest = (kind: string, value: string) => createHash("sha256").update(`firme-${kind}:${value}`).digest("hex");
export const accountsEnabled = () => Boolean(process.env.RESEND_API_KEY);

/** El correo con el código, en español (sencillo, se ve bien en cualquier cliente). */
export function codeEmail(code: string): { subject: string; html: string; text: string } {
  const subject = `Tu código para Firme por la Patria: ${code}`;
  const text = `Tu código para conectar tu cuenta en Firme por la Patria Game es ${code}. Vence en ${CODE_MINUTES} minutos. Si no lo pediste, ignora este correo.`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#0b1a3a;color:#fff;border-radius:16px">
<h1 style="margin:0 0 8px;font-size:22px;color:#ffd23f">Firme por la Patria Game</h1>
<p style="font-size:16px">Este es tu código para conectar tu cuenta y guardar tu progreso:</p>
<p style="font-size:40px;letter-spacing:10px;font-weight:bold;text-align:center;background:#16306b;border-radius:12px;padding:16px;margin:16px 0">${code}</p>
<p style="font-size:14px;color:#c9d3ea">Vence en ${CODE_MINUTES} minutos. Si no lo pediste, ignora este correo.</p>
</div>`;
  return { subject, html, text };
}

export type SendResult = { ok: true } | { ok: false; reason: "invalid" | "wait" | "off" | "failed" };

/** Genera un código, lo guarda (solo su hash) y lo envía por correo. */
export async function sendCode(rawEmail: unknown): Promise<SendResult> {
  const email = cleanEmail(rawEmail);
  if (!validEmail(email)) return { ok: false, reason: "invalid" };
  if (!accountsEnabled()) return { ok: false, reason: "off" };
  const previous: { sent_at: string }[] = await rest(`email_codes?email=eq.${encodeURIComponent(email)}&select=sent_at`);
  if (previous[0] && Date.now() - Date.parse(previous[0].sent_at) < RESEND_SECONDS * 1000) return { ok: false, reason: "wait" };
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await rest("email_codes?on_conflict=email", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      email,
      code_hash: digest("code", `${email}:${code}`),
      expires_at: new Date(Date.now() + CODE_MINUTES * 60_000).toISOString(),
      attempts: 0,
      sent_at: new Date().toISOString(),
    }),
  });
  const message = codeEmail(code);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: SENDER, to: [email], subject: message.subject, html: message.html, text: message.text }),
  });
  if (!response.ok) {
    console.error("[accounts] Resend", response.status, await response.text());
    return { ok: false, reason: "failed" };
  }
  return { ok: true };
}

export type VerifyResult =
  | { ok: true; token: string; email: string; playerId: string; playerSecret: string | null; existing: boolean; profile: unknown }
  | { ok: false; reason: "invalid" | "expired" | "wrong" | "tries" | "player" };

/**
 * Confirma el código. Si el correo es nuevo, queda unido al jugador de este
 * dispositivo. Si ya tenía cuenta (otro dispositivo), este dispositivo pasa a
 * ser ese jugador: recibe un secreto propio para el ranking y el progreso
 * guardado en la nube. Devuelve el token de sesión del dispositivo.
 */
export async function verifyCode(rawEmail: unknown, rawCode: unknown, playerId: string, secret: string): Promise<VerifyResult> {
  const email = cleanEmail(rawEmail);
  if (!validEmail(email) || !validCode(rawCode)) return { ok: false, reason: "invalid" };
  const rows: { code_hash: string; expires_at: string; attempts: number }[] = await rest(`email_codes?email=eq.${encodeURIComponent(email)}&select=code_hash,expires_at,attempts`);
  const row = rows[0];
  if (!row || Date.parse(row.expires_at) < Date.now()) return { ok: false, reason: "expired" };
  if (row.attempts >= MAX_ATTEMPTS) return { ok: false, reason: "tries" };
  const expected = Buffer.from(row.code_hash, "hex");
  const given = Buffer.from(digest("code", `${email}:${rawCode.trim()}`), "hex");
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    await rest(`email_codes?email=eq.${encodeURIComponent(email)}`, { method: "PATCH", body: JSON.stringify({ attempts: row.attempts + 1 }) });
    return { ok: false, reason: row.attempts + 1 >= MAX_ATTEMPTS ? "tries" : "wrong" };
  }
  // El código sirve una sola vez.
  await rest(`email_codes?email=eq.${encodeURIComponent(email)}`, { method: "DELETE" });

  // El jugador de este dispositivo tiene que existir (se inscribe solo al llegar al lobby).
  const device = await findPlayer(playerId);
  if (!device || !(await secretMatches(device, secret))) return { ok: false, reason: "player" };

  const accounts: { player_id: string }[] = await rest(`accounts?email=eq.${encodeURIComponent(email)}&select=player_id`);
  let existing = false;
  let linkedPlayer = device.id;
  let playerSecret: string | null = null;
  if (!accounts[0]) {
    await rest("accounts", { method: "POST", body: JSON.stringify({ email, player_id: device.id }) });
  } else if (accounts[0].player_id !== device.id) {
    // Ya tenía cuenta con otro jugador: este dispositivo pasa a ser ese jugador.
    existing = true;
    linkedPlayer = accounts[0].player_id;
    playerSecret = randomBytes(32).toString("hex");
    await rest("player_secrets", { method: "POST", body: JSON.stringify({ secret_hash: secretHash(playerSecret), player_id: linkedPlayer }) });
  } else {
    existing = true;
  }

  const token = randomBytes(32).toString("hex");
  await rest("account_tokens", { method: "POST", body: JSON.stringify({ token_hash: digest("token", token), email }) });
  const saved: { data: unknown }[] = await rest(`cloud_profiles?email=eq.${encodeURIComponent(email)}&select=data`);
  return { ok: true, token, email, playerId: linkedPlayer, playerSecret, existing, profile: saved[0]?.data ?? null };
}

/** El correo de la cuenta de ese token (null si no sirve). */
export async function accountFor(token: unknown): Promise<string | null> {
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return null;
  const rows: { email: string }[] = await rest(`account_tokens?token_hash=eq.${digest("token", token)}&select=email`);
  if (!rows[0]) return null;
  await rest(`account_tokens?token_hash=eq.${digest("token", token)}`, { method: "PATCH", body: JSON.stringify({ last_used: new Date().toISOString() }) });
  return rows[0].email;
}

const MAX_PROFILE_BYTES = 64 * 1024;

/** Guarda el progreso (JSON del perfil del juego, sin secretos). */
export async function saveProfile(email: string, data: unknown): Promise<boolean> {
  if (!data || typeof data !== "object") return false;
  const json = JSON.stringify(data);
  if (json.length > MAX_PROFILE_BYTES) return false;
  await rest("cloud_profiles?on_conflict=email", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ email, data, updated_at: new Date().toISOString() }),
  });
  return true;
}

export async function loadProfile(email: string): Promise<unknown> {
  const rows: { data: unknown }[] = await rest(`cloud_profiles?email=eq.${encodeURIComponent(email)}&select=data`);
  return rows[0]?.data ?? null;
}

/** Cierra la sesión de ese dispositivo. */
export async function signOut(token: unknown): Promise<void> {
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return;
  await rest(`account_tokens?token_hash=eq.${digest("token", token)}`, { method: "DELETE" });
}

/** Cobra (una sola vez) las monedas regaladas a esa cuenta; devuelve cuántas eran. */
export async function claimCoinGrants(email: string): Promise<number> {
  const claimed: unknown = await rest("rpc/claim_coin_grants", { method: "POST", body: JSON.stringify({ p_email: email }) });
  return typeof claimed === "number" && claimed > 0 ? claimed : 0;
}
