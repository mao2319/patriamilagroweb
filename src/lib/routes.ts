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

export const cityPaths = (slug: string): LocalePaths => ({ es: `${PATHS.cities.es}/${slug}`, en: `${PATHS.cities.en}/${slug}` });
