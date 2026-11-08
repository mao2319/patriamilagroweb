import { BEAT_SECONDS, beatRoom, coopEnabled, identify, joinRoom, leaveRoom, moveRoom, openRoom, realtimeConfig, validLevel } from "@/lib/coop";
import { rankingEnabled, validId } from "@/lib/ranking";

// Salas para jugar en compañía. Un solo POST con { action }:
//  open  { session, player?, secret?, country?, mission, level, joinable? } → { room, channel, max, realtime, beat }
//  join  { session, host, player?, secret?, country? } → { room, channel, mission, level, host, hostName, members, realtime, beat }
//  beat  { session, room, joinable? } → { host, members }
//  move  { session, room, mission, level } → { ok }   (el anfitrión: otra misión con los mismos)
//  leave { session, room } → { ok }
// La partida va por Supabase Realtime en `channel`; aquí solo se lleva quién está.
export async function POST(request: Request) {
  if (!rankingEnabled() || !coopEnabled()) return Response.json({ error: "coop-off" }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || !validId(body.session)) return Response.json({ error: "bad-request" }, { status: 400 });
  const headers = { "Cache-Control": "no-store" };
  const realtime = realtimeConfig();
  try {
    switch (body.action) {
      case "open": {
        if (!validLevel(body.mission) || !validLevel(body.level)) return Response.json({ error: "bad-request" }, { status: 400 });
        const who = await identify(body.player, body.secret, body.country);
        const room = await openRoom(body.session, who, body.mission, body.level, body.joinable !== false);
        return Response.json({ ...room, realtime, beat: BEAT_SECONDS }, { headers });
      }
      case "join": {
        if (!validId(body.host)) return Response.json({ error: "bad-request" }, { status: 400 });
        const who = await identify(body.player, body.secret, body.country);
        const joined = await joinRoom(body.host, body.session, who);
        if (!joined.ok) return Response.json(joined, { status: 409, headers });
        return Response.json({ ...joined, realtime, beat: BEAT_SECONDS }, { headers });
      }
      case "beat": {
        if (!validId(body.room)) return Response.json({ error: "bad-request" }, { status: 400 });
        const joinable = typeof body.joinable === "boolean" ? body.joinable : null;
        const beat = await beatRoom(body.room, body.session, joinable);
        return Response.json(beat, { status: beat.ok ? 200 : 410, headers });
      }
      case "move": {
        if (!validId(body.room) || !validLevel(body.mission) || !validLevel(body.level)) return Response.json({ error: "bad-request" }, { status: 400 });
        const moved = await moveRoom(body.room, body.session, body.mission, body.level);
        return Response.json(moved, { status: moved.ok ? 200 : 410, headers });
      }
      case "leave": {
        if (!validId(body.room)) return Response.json({ error: "bad-request" }, { status: 400 });
        return Response.json(await leaveRoom(body.room, body.session), { headers });
      }
      default:
        return Response.json({ error: "bad-request" }, { status: 400 });
    }
  } catch (error) {
    console.error("[rooms]", error);
    return Response.json({ error: "rooms-failed" }, { status: 502 });
  }
}
