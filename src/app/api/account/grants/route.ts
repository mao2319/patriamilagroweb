import { accountFor, claimCoinGrants } from "@/lib/accounts";
import { rankingEnabled } from "@/lib/ranking";

// Monedas regaladas a la cuenta (Authorization: Bearer <token>): POST las cobra
// una sola vez y responde { ok, coins } con las que había pendientes.
const token = (request: Request) => request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null;

export async function POST(request: Request) {
  if (!rankingEnabled()) return Response.json({ ok: false, reason: "off" }, { status: 503 });
  const email = await accountFor(token(request));
  if (!email) return Response.json({ ok: false, reason: "session" }, { status: 401 });
  const coins = await claimCoinGrants(email);
  return Response.json({ ok: true, coins }, { headers: { "Cache-Control": "no-store" } });
}
