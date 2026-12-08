import { createHash } from "node:crypto";
import { countryName, validCountry } from "@/lib/countries";

// Ranking del juego: jugadores y puntajes en Supabase, siempre desde el
// servidor del portal (llave de servidor). El juego nunca habla con la base de
// datos directamente.

const url = () => (process.env.SUPABASE_URL ?? "").replace(/\/$/, "");
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
export const rankingEnabled = () => Boolean(url() && key());

export type Scope = "weekly" | "global" | "country";
export const SCOPES: Scope[] = ["weekly", "global", "country"];

export interface RankRow {
  rank: number;
  name: string;
  country: string | null;
  /** Nombre del país en español («Colombia»); vacío si no se sabe. */
  countryName: string;
  best: number;
  me: boolean;
  /** Está jugando ahora (punto verde en el ranking). */
  online: boolean;
}

export async function rest(path: string, init: RequestInit = {}) {
  const response = await fetch(`${url()}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    // Las llaves clásicas (JWT) van también como Authorization; las nuevas (sb_secret_…) solo como apikey.
    headers: {
      apikey: key(),
      ...(key().startsWith("eyJ") ? { Authorization: `Bearer ${key()}` } : {}),
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${await response.text()}`);
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

/** Cuántas filas tiene una tabla (sin traerlas). */
export async function restCount(table: string): Promise<number> {
  const response = await fetch(`${url()}/rest/v1/${table}?select=*`, {
    method: "HEAD",
    cache: "no-store",
    headers: {
      apikey: key(),
      ...(key().startsWith("eyJ") ? { Authorization: `Bearer ${key()}` } : {}),
      Prefer: "count=exact",
    },
  });
  if (!response.ok) throw new Error(`Supabase ${response.status}`);
  // Content-Range: 0-24/1234 (o */0 si está vacía).
  const total = Number((response.headers.get("content-range") ?? "").split("/")[1]);
  return Number.isFinite(total) ? total : 0;
}

export const hash = (secret: string) => createHash("sha256").update(`firme-ranking:${secret}`).digest("hex");

// ── Nombres ──
const BLOCKED = ["puta", "puto", "mierda", "marica", "gonorrea", "hijueputa", "malparido", "verga", "culo", "fuck", "shit"];
const ALLOWED = /^[\p{L}\p{N} ]+$/u;

export const cleanName = (name: string) => name.trim().replace(/\s+/g, " ");

/** Problema del nombre (clave de texto) o null si sirve. Las mismas reglas que en el juego. */
export function nameProblem(raw: string): string | null {
  const name = cleanName(raw);
  if (name.length < 3) return "short";
  if (name.length > 16) return "long";
  if (!ALLOWED.test(name)) return "chars";
  const compact = name.toLowerCase().replace(/ /g, "");
  if (BLOCKED.some((word) => compact.includes(word))) return "rude";
  return null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validId = (id: unknown): id is string => typeof id === "string" && UUID.test(id);
export const validSecret = (secret: unknown): secret is string => typeof secret === "string" && secret.length >= 16 && secret.length <= 128;
export { validCountry };

interface PlayerRow {
  id: string;
  secret_hash: string;
  name: string;
  country: string | null;
}

export async function findPlayer(id: string): Promise<PlayerRow | null> {
  const rows: PlayerRow[] = await rest(`players?id=eq.${id}&select=id,secret_hash,name,country`);
  return rows[0] ?? null;
}

/**
 * ¿Es un secreto válido de este jugador? El del dispositivo donde se creó o el
 * de otro dispositivo que entró con su cuenta de correo (player_secrets).
 */
export async function secretMatches(player: PlayerRow, secret: string): Promise<boolean> {
  const hashed = hash(secret);
  if (player.secret_hash === hashed) return true;
  const rows: { player_id: string }[] = await rest(`player_secrets?secret_hash=eq.${hashed}&select=player_id`);
  return rows.some((row) => row.player_id === player.id);
}

/** ¿Lo tiene otro jugador? (sin distinguir mayúsculas). */
export async function nameTaken(name: string, exceptId?: string): Promise<boolean> {
  const rows: { id: string }[] = await rest(`players?name_key=eq.${encodeURIComponent(cleanName(name).toLowerCase())}&select=id`);
  return rows.some((row) => row.id !== exceptId);
}

export type RegisterResult = { ok: true; name: string } | { ok: false; reason: "secret" | "taken" | "short" | "long" | "chars" | "rude" };

/**
 * Crea o actualiza al jugador (id + secreto del dispositivo). Si el nombre ya
 * es de otro, no se cambia y se avisa.
 */
export async function registerPlayer(id: string, secret: string, rawName: string, country: string | null): Promise<RegisterResult> {
  const name = cleanName(rawName);
  const problem = nameProblem(name);
  const existing = await findPlayer(id);
  if (existing && !(await secretMatches(existing, secret))) return { ok: false, reason: "secret" };
  if (problem) return { ok: false, reason: problem as "short" };
  if (await nameTaken(name, id)) return { ok: false, reason: "taken" };
  if (existing) {
    await rest(`players?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name, country: country ?? existing.country, updated_at: new Date().toISOString() }),
    });
  } else {
    await rest("players", { method: "POST", body: JSON.stringify({ id, secret_hash: hash(secret), name, country }) });
  }
  return { ok: true, name };
}

/** Guarda el puntaje de una partida (solo si el secreto es del jugador). */
export async function submitScore(id: string, secret: string, levelId: string, score: number, timeSeconds: number, won: boolean, country: string | null) {
  const player = await findPlayer(id);
  if (!player || !(await secretMatches(player, secret))) return false;
  await rest("scores", {
    method: "POST",
    body: JSON.stringify({
      player_id: id,
      level_id: levelId.slice(0, 64),
      score: Math.max(0, Math.min(100000, Math.round(score))),
      time_seconds: Math.max(0, timeSeconds),
      won,
      country: country ?? player.country,
    }),
  });
  if (country && !player.country) await rest(`players?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ country }) });
  return true;
}

/** Los primeros del alcance y el puesto del jugador (si se pasa su id). */
export async function getRanking(scope: Scope, country: string | null, playerId: string | null, limit = 10) {
  const top: { rank: number; player_id: string; name: string; country: string | null; best: number; online?: boolean }[] = await rest("rpc/leaderboard", {
    method: "POST",
    body: JSON.stringify({ p_scope: scope, p_country: country, p_limit: limit }),
  });
  let me: { rank: number; best: number } | null = null;
  if (playerId) {
    const rows: { rank: number; best: number }[] = await rest("rpc/player_rank", {
      method: "POST",
      body: JSON.stringify({ p_scope: scope, p_country: country, p_player: playerId }),
    });
    me = rows[0] ?? null;
  }
  const rows: RankRow[] = top.map((row) => ({
    rank: Number(row.rank),
    name: row.name,
    country: row.country,
    countryName: row.country ? countryName(row.country) : "",
    best: row.best,
    me: row.player_id === playerId,
    online: row.online === true,
  }));
  return { scope, country, top: rows, me };
}

// ── Ranking por ciudad ──

const LEVEL = /^[a-z0-9_]{3,64}$/;
export const validLevel = (level: unknown): level is string => typeof level === "string" && LEVEL.test(level);

export interface CityRankRow {
  rank: number;
  name: string;
  country: string | null;
  countryName: string;
  /** Misiones completadas en ese mapa. */
  missions: number;
  /** Mejor tiempo al completar ese mapa, en segundos (0 si no lo ha completado). */
  bestTime: number;
  best: number;
  /** Puesto entre los jugadores de su país (0 si no se sabe su país). */
  national: number;
  me: boolean;
  online: boolean;
}

/** El ranking de un mapa, el mejor de la semana ahí y el puesto del jugador. */
export async function getCityRanking(level: string, playerId: string | null, limit = 50) {
  const rows: {
    rank: number;
    player_id: string;
    name: string;
    country: string | null;
    missions: number;
    best_time: number | null;
    best: number;
    national_rank: number | null;
    online: boolean;
  }[] = await rest("rpc/city_leaderboard", { method: "POST", body: JSON.stringify({ p_level: level, p_limit: limit }) });
  const week: { name: string; country: string | null; best: number; missions: number; best_time: number | null }[] = await rest("rpc/city_week_best", {
    method: "POST",
    body: JSON.stringify({ p_level: level }),
  });
  let me: { rank: number; best: number; missions: number; bestTime: number } | null = null;
  if (playerId) {
    const mine: { rank: number; best: number; missions: number; best_time: number | null }[] = await rest("rpc/city_player_rank", {
      method: "POST",
      body: JSON.stringify({ p_level: level, p_player: playerId }),
    });
    if (mine[0]) me = { rank: Number(mine[0].rank), best: mine[0].best, missions: mine[0].missions, bestTime: Number(mine[0].best_time ?? 0) };
  }
  const top: CityRankRow[] = rows.map((row) => ({
    rank: Number(row.rank),
    name: row.name,
    country: row.country,
    countryName: row.country ? countryName(row.country) : "",
    missions: row.missions,
    bestTime: Number(row.best_time ?? 0),
    best: row.best,
    national: Number(row.national_rank ?? 0),
    me: row.player_id === playerId,
    online: row.online === true,
  }));
  const best = week[0]
    ? { name: week[0].name, country: week[0].country, countryName: week[0].country ? countryName(week[0].country) : "", best: week[0].best, missions: week[0].missions, bestTime: Number(week[0].best_time ?? 0) }
    : null;
  return { level, top, me, week: best };
}

// ── En línea y visualizaciones ──

/**
 * Una sesión del juego avisa que sigue conectada (y, la primera vez, suma una
 * visualización). Devuelve cuántos hay en línea y el total de visualizaciones.
 */
export async function heartbeat(session: string, visit: boolean, player: string | null): Promise<{ online: number; views: number }> {
  const rows: { online: number; views: number }[] = await rest("rpc/heartbeat", {
    method: "POST",
    body: JSON.stringify({ p_session: session, p_visit: visit, p_player: player }),
  });
  const row = rows?.[0];
  return { online: Math.max(0, Number(row?.online ?? 0)), views: Math.max(0, Number(row?.views ?? 0)) };
}

export interface PresenceDetail {
  online: number;
  guests: number;
  views: number;
  today: number;
  week: number;
  players: { id: string; name: string; country: string | null; countryName: string; best: number; me: boolean; room: CoopSeat | null }[];
  /** Jugadores con nombre que se conectaron hoy y esta semana (hora de Colombia). */
  playersToday: number;
  playersWeek: number;
  /** Los de hoy y la semana, lo más reciente primero; ago: minutos desde su última conexión. */
  todayPlayers: SeenPlayer[];
  weekPlayers: SeenPlayer[];
  /** Visitas de los últimos 7 días, hoy primero (YYYY-MM-DD). */
  days: { day: string; value: number }[];
}

export interface SeenPlayer {
  id: string;
  name: string;
  country: string | null;
  countryName: string;
  best: number;
  me: boolean;
  ago: number;
}

/** Sala abierta del jugador (para el botón «Unirse»): mapa y puestos ocupados. */
export interface CoopSeat {
  level: string;
  mission: string;
  players: number;
  max: number;
}

/**
 * El detalle del contador del lobby: quiénes están jugando ahora (nombre, país
 * y mejor puntaje), los invitados sin nombre y las visitas de hoy, de la
 * semana y en total.
 */
export async function presenceDetail(playerId: string | null, limit = 50, rooms: Map<string, CoopSeat> = new Map()): Promise<PresenceDetail> {
  const raw = await rest("rpc/presence_detail", { method: "POST", body: JSON.stringify({ p_limit: limit }) });
  const data = (raw ?? {}) as Record<string, unknown>;
  const count = (value: unknown) => Math.max(0, Number(value ?? 0) || 0);
  const players = Array.isArray(data.players) ? (data.players as { id: string; name: string; country: string | null; best: number }[]) : [];
  return {
    online: count(data.online),
    guests: count(data.guests),
    views: count(data.views),
    today: count(data.today),
    week: count(data.week),
    players: players.map((row) => ({
      id: row.id,
      name: row.name,
      country: row.country,
      countryName: row.country ? countryName(row.country) : "",
      best: count(row.best),
      me: row.id === playerId,
      room: row.id !== playerId ? (rooms.get(row.id) ?? null) : null,
    })),
    playersToday: count(data.playersToday),
    playersWeek: count(data.playersWeek),
    todayPlayers: seen(data.todayPlayers, playerId),
    weekPlayers: seen(data.weekPlayers, playerId),
    days: Array.isArray(data.days)
      ? (data.days as { day: string; value: number }[]).map((row) => ({ day: String(row.day), value: count(row.value) }))
      : [],
  };
}

function seen(value: unknown, playerId: string | null): SeenPlayer[] {
  if (!Array.isArray(value)) return [];
  const count = (v: unknown) => Math.max(0, Number(v ?? 0) || 0);
  return (value as { id: string; name: string; country: string | null; best: number; ago: number }[]).map((row) => ({
    id: row.id,
    name: row.name,
    country: row.country,
    countryName: row.country ? countryName(row.country) : "",
    best: count(row.best),
    me: row.id === playerId,
    ago: count(row.ago),
  }));
}
