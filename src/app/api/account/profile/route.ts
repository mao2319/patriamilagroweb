import { accountFor, loadProfile, saveProfile } from "@/lib/accounts";
import { rankingEnabled } from "@/lib/ranking";

// Progreso en la nube del jugador con cuenta (Authorization: Bearer <token>).
// GET lo devuelve; PUT lo guarda ({ data }).
const token = (request: Request) => request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null;

export async function GET(request: Request) {
  if (!rankingEnabled()) return Response.json({ ok: false, reason: "off" }, { status: 503 });
  const email = await accountFor(token(request));
  if (!email) return Response.json({ ok: false, reason: "session" }, { status: 401 });
  return Response.json({ ok: true, email, data: await loadProfile(email) }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  if (!rankingEnabled()) return Response.json({ ok: false, reason: "off" }, { status: 503 });
  const email = await accountFor(token(request));
  if (!email) return Response.json({ ok: false, reason: "session" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const saved = await saveProfile(email, body?.data);
  return Response.json({ ok: saved }, { status: saved ? 200 : 400 });
}
