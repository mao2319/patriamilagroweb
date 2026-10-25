import { heartbeat, rankingEnabled, validId } from "@/lib/ranking";

// En línea y visualizaciones para el lobby del juego: { session, visit }. Cada
// sesión (una por pestaña) avisa cada 30 s; con visit la primera vez suma una
// visualización. Responde { online, views }.
export async function POST(request: Request) {
  if (!rankingEnabled()) return Response.json({ error: "ranking-off" }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || !validId(body.session)) return Response.json({ error: "bad-request" }, { status: 400 });
  try {
    const counts = await heartbeat(body.session, body.visit === true);
    return Response.json(counts, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[presence]", error);
    return Response.json({ error: "presence-failed" }, { status: 502 });
  }
}
