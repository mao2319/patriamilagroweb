import { verifyCode } from "@/lib/accounts";
import { rankingEnabled, validId, validSecret } from "@/lib/ranking";

// El juego confirma el código: { email, code, id, secret } (el jugador de este
// dispositivo). Devuelve el token de sesión, el jugador que queda y, si la
// cuenta ya existía, el progreso guardado.
export async function POST(request: Request) {
  if (!rankingEnabled()) return Response.json({ ok: false, reason: "off" }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || !validId(body.id) || !validSecret(body.secret)) return Response.json({ ok: false, reason: "invalid" }, { status: 400 });
  try {
    const result = await verifyCode(body.email, body.code, body.id, body.secret);
    return Response.json(result, { status: result.ok ? 200 : 400, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[account/verify]", error);
    return Response.json({ ok: false, reason: "failed" }, { status: 502 });
  }
}
