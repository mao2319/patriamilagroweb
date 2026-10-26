import { signOut } from "@/lib/accounts";
import { rankingEnabled } from "@/lib/ranking";

// Cierra la sesión de este dispositivo (Authorization: Bearer <token>).
export async function POST(request: Request) {
  if (!rankingEnabled()) return Response.json({ ok: false }, { status: 503 });
  await signOut(request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null);
  return Response.json({ ok: true });
}
