import { sendCode } from "@/lib/accounts";
import { rankingEnabled } from "@/lib/ranking";

// El juego pide el código para conectar la cuenta: { email }.
export async function POST(request: Request) {
  if (!rankingEnabled()) return Response.json({ ok: false, reason: "off" }, { status: 503 });
  const body = await request.json().catch(() => null);
  try {
    const result = await sendCode(body?.email);
    const status = result.ok ? 200 : result.reason === "invalid" ? 400 : result.reason === "wait" ? 429 : result.reason === "off" ? 503 : 502;
    return Response.json(result, { status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[account/send]", error);
    return Response.json({ ok: false, reason: "failed" }, { status: 502 });
  }
}
