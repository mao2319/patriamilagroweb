import { getCityRanking, rankingEnabled, validId, validLevel } from "@/lib/ranking";

const CITY_LIST = 50;

// Ranking de un mapa para el juego: ?mapa=<levelId>&id=<jugador>. Los 50 primeros (jugador,
// misiones completadas, mejor tiempo, puntos y posición nacional), el mejor de la semana
// en ese mapa y el puesto del jugador.
export async function GET(request: Request) {
  if (!rankingEnabled()) return Response.json({ error: "ranking-off" }, { status: 503 });
  const params = new URL(request.url).searchParams;
  const level = params.get("mapa");
  if (!validLevel(level)) return Response.json({ error: "bad-request" }, { status: 400 });
  const id = params.get("id");
  try {
    const ranking = await getCityRanking(level, validId(id) ? id : null, CITY_LIST);
    return Response.json(ranking, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[ranking/city]", error);
    return Response.json({ error: "ranking-failed" }, { status: 502 });
  }
}
