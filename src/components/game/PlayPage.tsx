import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import GameExperience from "@/components/game/GameExperience";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
import { CONTROLS } from "@/lib/faq";
import { PATHS } from "@/lib/routes";
import { breadcrumbs, structuredData } from "@/lib/site";
import { unityBuildVersion } from "@/lib/unityBuildVersion";

// Dónde está el build WebGL de Unity. Por defecto, en este mismo sitio
// (public/unity), que es donde el hosting envía los encabezados que pide Unity.
const BUILD_URL = (process.env.NEXT_PUBLIC_UNITY_BUILD_URL || "/unity").replace(/\/$/, "");

// Página del juego, en los dos idiomas: «/jugar» y «/en/play». El juego toma el
// idioma de <html lang>, que pone el layout de cada idioma.
export default function PlayPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <main lang={locale} className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 pb-8 pt-4 sm:px-8">
      <JsonLd data={structuredData(locale)} />
      <JsonLd data={breadcrumbs(locale, [{ name: t.home.play, paths: PATHS.play }])} />
      {/* El juego primero; debajo, en una sola línea: título, ayuda, volver y pantalla completa. */}
      <GameExperience
        t={t}
        buildUrl={BUILD_URL}
        buildVersion={unityBuildVersion()}
        footerStart={<h1 className="text-xl font-bold sm:text-2xl">{t.play.title}</h1>}
        footerEnd={
          <Link
            href={t.routes.home}
            className="inline-flex min-h-11 items-center rounded-full border border-foreground/30 px-5 font-semibold text-foreground"
          >
            {t.play.back}
          </Link>
        }
      />
      <section aria-labelledby="sobre-el-juego" className="mt-8 flex flex-col gap-4">
        <h2 id="sobre-el-juego" className="font-display text-3xl">
          {t.home.howTo}
        </h2>
        <p className="max-w-3xl leading-relaxed text-muted">{t.home.lead}</p>
        <h3 className="text-xl font-bold">{t.pages.controls}</h3>
        <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {CONTROLS[locale].map(([action, keys]) => (
            <div key={action} className="flex justify-between gap-4 border-b border-foreground/10 py-2">
              <dt>{action}</dt>
              <dd className="text-right font-bold">{keys}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted">{t.pages.touch}</p>
        <Link href={PATHS.about[locale]} prefetch={false} className="self-start font-semibold underline underline-offset-4">
          {t.pages.faq}
        </Link>
      </section>
      <footer className="mt-8 border-t border-foreground/10 py-6">
        <SiteNav t={t} />
      </footer>
    </main>
  );
}
