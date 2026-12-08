import { coopEnabled, openRooms } from "@/lib/coop";
import { heartbeat, presenceDetail, rankingEnabled, validId } from "@/lib/ranking";

// En línea y visualizaciones para el lobby del juego: { session, visit, player }.
// Cada sesión (una por pestaña) avisa cada 30 s qué jugador es (para el punto
// verde del ranking); con visit la primera vez suma una visualización.
// Responde { online, views }.
export async function POST(request: Request) {
  if (!rankingEnabled()) return Response.json({ error: "ranking-off" }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || !validId(body.session)) return Response.json({ error: "bad-request" }, { status: 400 });
  try {
    const counts = await heartbeat(body.session, body.visit === true, validId(body.player) ? body.player : null);
    return Response.json(counts, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[presence]", error);
    return Response.json({ error: "presence-failed" }, { status: 502 });
  }
}

// Detalle al tocar el contador en el lobby: ?id=<jugador> (para marcarlo).
// Responde { online, guests, views, today, week, players: [{ id, name, country, countryName, best, me, room }] };
// room ({ level, mission, players, max }) si el jugador tiene una sala con puesto libre (botón «Unirse»).
// Además playersToday/playersWeek, todayPlayers/weekPlayers (con ago: minutos desde su última
// conexión) y days (visitas de los últimos 7 días) para las pestañas Hoy, Semana y Total.
export async function GET(request: Request) {
  if (!rankingEnabled()) return Response.json({ error: "ranking-off" }, { status: 503 });
  const id = new URL(request.url).searchParams.get("id");
  try {
    // Si las salas fallan, el detalle sale igual (sin botones «Unirse»).
    const rooms = coopEnabled() ? await openRooms().catch(() => new Map()) : new Map();
    const detail = await presenceDetail(validId(id) ? id : null, 50, rooms);
    return Response.json(detail, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[presence]", error);
    return Response.json({ error: "presence-failed" }, { status: 502 });
  }
}
