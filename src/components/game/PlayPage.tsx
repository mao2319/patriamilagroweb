import Link from "next/link";
import GameExperience from "@/components/game/GameExperience";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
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
    </main>
  );
}
