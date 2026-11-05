import type { Metadata } from "next";
import { getDictionary, type Locale } from "@/i18n/dictionaries";

type Route = "home" | "play";

/**
 * Dirección canónica de una página y la de su versión en el otro idioma
 * (hreflang), para que los buscadores muestren a cada quien la suya.
 */
export function localeAlternates(locale: Locale, route: Route): Metadata["alternates"] {
  const es = getDictionary("es").routes[route];
  const en = getDictionary("en").routes[route];
  return {
    canonical: locale === "es" ? es : en,
    languages: { "es-CO": es, en, "x-default": es },
  };
}
