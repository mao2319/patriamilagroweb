import { adminStats } from "@/lib/adminStats";

// Jugadores conectados, jugadores registrados con correo y visitas (solo lectura).
// Se arma en el servidor cada vez que se abre /admin; «Actualizar» recarga.

const number = (value: number) => value.toLocaleString("es-CO");
const date = (value: string | null) =>
  value ? new Date(value).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" }) : "—";
const day = (value: string) => new Date(`${value}T12:00:00Z`).toLocaleDateString("es-CO", { weekday: "short", day: "numeric", month: "short" });

export default async function StatsPanel() {
  let stats;
  try {
    stats = await adminStats();
  } catch (error) {
    console.error("[admin stats]", error);
    return <p className="rounded-2xl border border-danger p-4">No se pudieron leer los jugadores y las visitas de Supabase.</p>;
  }
  if (!stats) return <p className="rounded-2xl bg-surface p-4 text-muted">Falta conectar Supabase (SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY).</p>;

  const { presence, players, accountsTotal, accounts, daily } = stats;
  const busiest = Math.max(1, ...daily.map((row) => row.value));
  const tiles = [
    { label: "En línea ahora", value: presence.online, live: true },
    { label: "Visitas hoy", value: presence.today },
    { label: "Visitas esta semana", value: presence.week },
    { label: "Visitas en total", value: presence.views },
    { label: "Jugadores (ranking)", value: players },
    { label: "Cuentas con correo", value: accountsTotal },
  ];

  return (
    <section className="flex flex-col gap-5 rounded-2xl bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Jugadores y visitas</h2>
        <a href="/admin" className="rounded-full border border-white/20 px-4 py-1.5 text-sm font-bold hover:bg-white/10">
          Actualizar
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex min-w-0 flex-col gap-1 rounded-xl bg-background p-3">
            <span className="flex items-center gap-2 text-sm text-muted">
              {tile.live && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-400" aria-hidden="true" />}
              {tile.label}
            </span>
            <span className="text-2xl font-bold tabular-nums">{number(tile.value)}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <h3 className="font-bold">Conectados ahora</h3>
          {presence.players.length === 0 && presence.guests === 0 ? (
            <p className="text-sm text-muted">Nadie está jugando en este momento.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-white/10 rounded-xl bg-background">
              {presence.players.map((player) => (
                <li key={player.name} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-green-400" aria-hidden="true" />
                    <span className="truncate font-bold">{player.name}</span>
                  </span>
                  <span className="shrink-0 text-muted">
                    {player.countryName || player.country || "—"} · {number(player.best)} pts
                  </span>
                </li>
              ))}
              {presence.guests > 0 && (
                <li className="px-3 py-2 text-sm text-muted">
                  {presence.guests === 1 ? "1 invitado sin nombre todavía" : `${number(presence.guests)} invitados sin nombre todavía`}
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <h3 className="font-bold">Visitas por día (últimos {daily.length || 14} días)</h3>
          {daily.length === 0 ? (
            <p className="text-sm text-muted">Las visitas por día se cuentan desde el 26 de octubre de 2026.</p>
          ) : (
            <ul className="flex flex-col gap-1.5 rounded-xl bg-background p-3">
              {daily.map((row) => (
                <li key={row.day} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-2 text-sm">
                  <span className="text-muted">{day(row.day)}</span>
                  <span className="h-2.5 rounded-full bg-accent" style={{ width: `${Math.max(2, (row.value / busiest) * 100)}%` }} />
                  <span className="text-right font-bold tabular-nums">{number(row.value)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="font-bold">Registrados con correo ({number(accountsTotal)})</h3>
        {accounts.length === 0 ? (
          <p className="text-sm text-muted">Todavía nadie ha conectado su cuenta con correo.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-background">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Correo</th>
                  <th className="px-3 py-2 font-medium">Jugador</th>
                  <th className="px-3 py-2 font-medium">País</th>
                  <th className="px-3 py-2 font-medium">Registro</th>
                  <th className="px-3 py-2 font-medium">Última vez</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {accounts.map((account) => (
                  <tr key={account.email}>
                    <td className="px-3 py-2 break-all">{account.email}</td>
                    <td className="px-3 py-2 font-bold">{account.name}</td>
                    <td className="px-3 py-2">{account.countryName || account.country || "—"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{date(account.createdAt)}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{date(account.lastUsed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
