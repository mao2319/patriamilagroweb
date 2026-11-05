"use client";

import Link from "next/link";
import { LOCALE_COOKIE, LOCALES, type Dictionary, type Locale } from "@/i18n/dictionaries";

// Selector ES / EN. Guarda la elección en una cookie para que la próxima visita
// a la raíz no lleve al otro idioma por el del navegador (ver src/proxy.ts).
function remember(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export default function LanguageSwitch({ t, hrefs }: { t: Dictionary; hrefs: Record<Locale, string> }) {
  return (
    <nav aria-label={t.language.label} className="flex rounded-full border-2 border-white/70 bg-black/40 p-1 text-sm font-black backdrop-blur">
      {LOCALES.map((locale) => {
        const current = locale === t.locale;
        return (
          <Link
            key={locale}
            href={hrefs[locale]}
            hrefLang={locale}
            // Sin precarga: la ruta se pide al hacer clic, ya con la cookie puesta (si no, la
            // precarga de «/» podría traer la redirección al inglés del navegador).
            prefetch={false}
            lang={locale}
            aria-current={current ? "page" : undefined}
            title={t.language[locale]}
            onClick={() => remember(locale)}
            className={`flex min-h-9 min-w-11 items-center justify-center rounded-full px-3 uppercase tracking-wide ${current ? "bg-accent text-accent-ink" : "text-white hover:bg-white/15"}`}
          >
            <span aria-hidden="true">{locale}</span>
            <span className="sr-only">{t.language[locale]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
