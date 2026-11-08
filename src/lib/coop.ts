import { type CoopSeat, findPlayer, rest, secretMatches, validCountry, validId, validSecret } from "@/lib/ranking";

// Jugar en compañía: salas de hasta 5 jugadores. El portal guarda quién está en
// cada sala (Supabase, llave de servidor) y entrega a los que entran el canal
// secreto de Realtime donde va la partida.

export const MAX_PLAYERS = 5;
/** Cada cuánto avisa el juego que sigue en la sala (la sala muere a los 45 s sin aviso). */
export const BEAT_SECONDS = 15;

const country = (value: unknown) => validCountry(typeof value === "string" ? value : null);

const LEVEL = /^[a-z0-9_-]{1,40}$/i;
export const validLevel = (value: unknown): value is string => typeof value === "string" && LEVEL.test(value);

export type CoopAction = "open" | "join" | "beat" | "leave";
export const ACTIONS: CoopAction[] = ["open", "join", "beat", "leave"];

/** Conexión a Realtime para el juego (la llave publicable es pública por diseño). */
export function realtimeConfig(): { url: string; key: string } | null {
  const base = (process.env.SUPABASE_URL ?? "").replace(/\/$/, "");
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
  if (!base || !key) return null;
  return { url: `${base.replace(/^http/, "ws")}/realtime/v1/websocket`, key };
}

export const coopEnabled = () => realtimeConfig() !== null;

export interface Identity {
  player: string | null;
  name: string;
  country: string | null;
}

/**
 * Quién es el que llama: con id y secreto válidos, su nombre y país del
 * ranking; si no, un invitado con el país que mandó el juego.
 */
export async function identify(player: unknown, secret: unknown, raw: unknown): Promise<Identity> {
  const fallback: Identity = { player: null, name: "", country: country(raw) };
  if (!validId(player) || !validSecret(secret)) return fallback;
  const row = await findPlayer(player);
  if (!row || !(await secretMatches(row, secret))) return fallback;
  return { player: row.id, name: row.name, country: row.country ?? fallback.country };
}

export interface Member {
  session: string;
  player: string | null;
  name: string;
  country: string | null;
}

const members = (value: unknown): Member[] =>
  Array.isArray(value)
    ? value.map((row: Record<string, unknown>) => ({
        session: String(row.session ?? ""),
        player: validId(row.player) ? row.player : null,
        name: typeof row.name === "string" ? row.name : "",
        country: country(row.country),
      }))
    : [];

type Raw = Record<string, unknown>;
const rpc = async (name: string, args: Raw): Promise<Raw> => ((await rest(`rpc/${name}`, { method: "POST", body: JSON.stringify(args) })) ?? {}) as Raw;

/** El anfitrión abre su sala al empezar una misión. */
export async function openRoom(session: string, who: Identity, mission: string, level: string, joinable: boolean) {
  const raw = await rpc("coop_open", {
    p_session: session,
    p_player: who.player,
    p_name: who.name,
    p_country: who.country,
    p_mission: mission,
    p_level: level,
    p_joinable: joinable,
  });
  return { ok: true as const, room: String(raw.room), channel: String(raw.channel), max: Number(raw.max) || MAX_PLAYERS };
}

/** Un jugador pide entrar a la sala del jugador `host`. */
export async function joinRoom(host: string, session: string, who: Identity) {
  const raw = await rpc("coop_join", { p_host_player: host, p_session: session, p_player: who.player, p_name: who.name, p_country: who.country });
  if (raw.ok !== true) return { ok: false as const, reason: String(raw.reason ?? "failed") };
  return {
    ok: true as const,
    room: String(raw.room),
    channel: String(raw.channel),
    mission: String(raw.mission),
    level: String(raw.level),
    host: String(raw.host),
    hostName: String(raw.hostName ?? ""),
    hostCountry: country(raw.hostCountry),
    max: Number(raw.max) || MAX_PLAYERS,
    members: members(raw.members),
  };
}

/** Aviso periódico (anfitrión o invitado): la sala sigue viva y quiénes están. */
export async function beatRoom(room: string, session: string, joinable: boolean | null) {
  const raw = await rpc("coop_beat", { p_room: room, p_session: session, p_joinable: joinable });
  if (raw.ok !== true) return { ok: false as const, reason: String(raw.reason ?? "failed") };
  return { ok: true as const, host: String(raw.host), members: members(raw.members) };
}

/** El anfitrión lleva la sala a otro mapa («Otra misión juntos»). */
export async function moveRoom(room: string, session: string, mission: string, level: string) {
  const raw = await rpc("coop_move", { p_room: room, p_session: session, p_mission: mission, p_level: level });
  if (raw.ok !== true) return { ok: false as const, reason: String(raw.reason ?? "failed") };
  return { ok: true as const };
}

export async function leaveRoom(room: string, session: string) {
  await rpc("coop_leave", { p_room: room, p_session: session });
  return { ok: true as const };
}

/** Salas a las que se puede entrar ahora, por id del jugador anfitrión. */
export async function openRooms(): Promise<Map<string, CoopSeat>> {
  const rows = ((await rest("rpc/coop_open_rooms", { method: "POST", body: "{}" })) ?? []) as Raw[];
  const map = new Map<string, CoopSeat>();
  for (const row of rows) {
    if (!validId(row.host_player)) continue;
    const players = Number(row.players) || 1;
    const max = Number(row.max_players) || MAX_PLAYERS;
    if (players >= max) continue;
    map.set(row.host_player, { mission: String(row.mission_id), level: String(row.level_id), players, max });
  }
  return map;
}
