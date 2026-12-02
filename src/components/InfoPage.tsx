import Link from "next/link";
import type { ReactNode } from "react";
import SiteNav from "@/components/SiteNav";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import type { Dictionary } from "@/i18n/dictionaries";
import { PATHS, playMap, type LocalePaths } from "@/lib/routes";

// Marco de las páginas de contenido (ciudades y «Acerca del juego»).
export default function InfoPage({ t, paths, title, lead, children }: { t: Dictionary; paths: LocalePaths; title: string; lead: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-6 sm:px-8">
      <div className="flex items-center justify-between gap-4">
        <Link href={PATHS.home[t.locale]} className="font-display text-xl text-accent">
          {t.play.title}
        </Link>
        <LanguageSwitch t={t} hrefs={paths} />
      </div>
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-4xl text-balance sm:text-6xl">{title}</h1>
        <p className="max-w-3xl text-lg text-muted">{lead}</p>
      </header>
      {children}
      <footer className="mt-auto flex flex-col gap-4 border-t border-foreground/10 py-6">
        <SiteNav t={t} />
        <p className="text-sm text-muted">{t.footer.fiction}</p>
      </footer>
    </main>
  );
}

export function PlayButton({ t, levelId = null }: { t: Dictionary; levelId?: string | null }) {
  return (
    <Link
      href={playMap(t.locale, levelId)}
      className="game-button inline-flex min-h-14 items-center self-start rounded-2xl border-4 border-white bg-accent px-8 font-display text-2xl uppercase tracking-wide text-accent-ink"
    >
      {t.home.play}
    </Link>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-display text-3xl">{title}</h2>
      {children}
    </section>
  );
}

/** Ficha de datos (nombre: valor). */
export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {items.map(([name, value]) => (
        <div key={name} className="rounded-2xl bg-surface px-4 py-3">
          <dt className="text-sm text-muted">{name}</dt>
          <dd className="font-bold break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
