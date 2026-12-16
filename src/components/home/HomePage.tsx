import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SiteNav from "@/components/SiteNav";
import StoreButtons from "@/components/StoreButtons";
import Advertise from "@/components/home/Advertise";
import Contact from "@/components/home/Contact";
import Features from "@/components/home/Features";
import Hero from "@/components/home/Hero";
import MissionCards from "@/components/home/MissionCards";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
import { getPublicContent } from "@/lib/missionStore";
import { structuredData } from "@/lib/site";

// Home de la demo: portada del juego, misiones, cómo se juega, pauta y tiendas,
// con lo editado en /admin (en caché, ver getPublicContent).
// La misma página sirve los dos idiomas: «/» en español y «/en» en inglés.
export default async function HomePage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const { missions, home, contact } = await getPublicContent();
  // El texto de /admin en el idioma de la página; si no está, el de fábrica.
  const lead = (locale === "en" ? home.leadEn : home.lead) || t.home.lead;
  return (
    <main lang={locale} className="relative flex flex-1 flex-col">
      <div className="absolute right-4 top-4 z-20 sm:right-8">
        <LanguageSwitch t={t} hrefs={{ es: getDictionary("es").routes.home, en: getDictionary("en").routes.home }} />
      </div>
      {/* Datos estructurados (schema.org): el juego, el sitio y la empresa, para Google, Bing y los asistentes de IA. */}
      <JsonLd data={structuredData(locale)} />
      <Hero t={t} heroUrl={home.heroUrl} lead={lead} />

      <section id="misiones" aria-labelledby="misiones-titulo" className="mx-auto flex w-full max-w-6xl scroll-mt-6 flex-col gap-6 px-4 py-14 sm:px-8">
        <div className="flex flex-col gap-2">
          <h2 id="misiones-titulo" className="font-display text-4xl sm:text-5xl">
            {t.home.missionsTitle}
          </h2>
          <p className="max-w-2xl text-lg text-muted">{t.home.missionsLead}</p>
        </div>
        <MissionCards t={t} missions={missions} />
      </section>

      <section aria-labelledby="como-se-juega" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-8">
        <h2 id="como-se-juega" className="font-display text-4xl sm:text-5xl">
          {t.home.howTo}
        </h2>
        <Features t={t} />
      </section>

      <Advertise t={t} />

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-8">
        <div className="flex flex-col gap-8 rounded-[2rem] border-4 border-game-violet bg-[radial-gradient(ellipse_at_top_right,#7b5cff_0%,#3b2a9c_55%,#22175e_100%)] p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-5">
            <p className="font-display text-3xl sm:text-4xl">{t.home.fullVersion}</p>
            <StoreButtons t={t} />
          </div>
          <div className="flex flex-col items-start gap-4 lg:items-center lg:text-center">
            <p className="text-lg font-semibold">{t.home.finalCta}</p>
            <Link
              href={t.routes.play}
              className="game-button inline-flex min-h-16 items-center rounded-2xl border-4 border-white bg-accent px-10 font-display text-3xl uppercase tracking-wide text-accent-ink"
            >
              {t.home.play}
            </Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto mt-auto flex w-full max-w-6xl flex-col gap-5 border-t border-foreground/10 px-4 py-8 sm:px-8">
        <SiteNav t={t} />
        <Contact t={t} whatsappNumber={contact.whatsappNumber} />
        <p className="text-sm text-muted">{t.footer.fiction}</p>
      </footer>
    </main>
  );
}
