import { countryName } from "@/lib/countries";
import { presenceDetail, rankingEnabled, rest, restCount, type PresenceDetail } from "@/lib/ranking";

// Resumen para /admin: quiénes están conectados, cuántos jugadores hay, quiénes
// tienen cuenta con correo y las visitas (total, hoy, semana y por día).

export interface RegisteredAccount {
  email: string;
  createdAt: string;
  lastUsed: string | null;
  name: string;
  country: string | null;
  countryName: string;
}

export interface AdminStats {
  presence: PresenceDetail;
  players: number;
  accountsTotal: number;
  accounts: RegisteredAccount[];
  daily: { day: string; value: number }[];
}

const ACCOUNTS_LIST = 500;
const DAYS = 14;

export async function adminStats(): Promise<AdminStats | null> {
  if (!rankingEnabled()) return null;
  const [presence, players, accountsTotal, rows, tokens, daily] = await Promise.all([
    presenceDetail(null, 100),
    restCount("players"),
    restCount("accounts"),
    rest(`accounts?select=email,created_at,players(name,country)&order=created_at.desc&limit=${ACCOUNTS_LIST}`) as Promise<
      { email: string; created_at: string; players: { name: string; country: string | null } | null }[]
    >,
    rest("account_tokens?select=email,last_used&order=last_used.desc&limit=2000") as Promise<{ email: string; last_used: string }[]>,
    rest(`site_visits_daily?select=day,value&order=day.desc&limit=${DAYS}`) as Promise<{ day: string; value: number }[]>,
  ]);
  // La última vez que cada cuenta usó el juego (la sesión más reciente).
  const lastUsed = new Map<string, string>();
  for (const token of tokens ?? []) if (!lastUsed.has(token.email)) lastUsed.set(token.email, token.last_used);
  return {
    presence,
    players,
    accountsTotal,
    accounts: (rows ?? []).map((row) => ({
      email: row.email,
      createdAt: row.created_at,
      lastUsed: lastUsed.get(row.email) ?? null,
      name: row.players?.name ?? "—",
      country: row.players?.country ?? null,
      countryName: row.players?.country ? countryName(row.players.country) : "",
    })),
    daily: (daily ?? []).map((row) => ({ day: row.day, value: Number(row.value) || 0 })),
  };
}
