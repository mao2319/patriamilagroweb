import { getDictionary, type Locale } from "@/i18n/dictionaries";

// Cada página pública con su dirección en los dos idiomas. De aquí salen el
// hreflang, el sitemap y los enlaces: así nunca se contradicen.
export type LocalePaths = Record<Locale, string>;

const es = getDictionary("es").routes;
const en = getDictionary("en").routes;

export const PATHS = {
  home: { es: es.home, en: en.home },
  play: { es: es.play, en: en.play },
  about: { es: "/acerca", en: "/en/about" },
  cities: { es: "/ciudades", en: "/en/cities" },
} satisfies Record<string, LocalePaths>;

/** El juego, abierto directo en un mapa (lo lee MapLink.cs en Unity). */
export const playMap = (locale: Locale, levelId: string | null) => (levelId ? `${PATHS.play[locale]}?mapa=${levelId}` : PATHS.play[locale]);

export const cityPaths = (slug: string): LocalePaths => ({ es: `${PATHS.cities.es}/${slug}`, en: `${PATHS.cities.en}/${slug}` });
