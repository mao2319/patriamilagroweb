import type { MetadataRoute } from "next";
import { CITIES } from "@/lib/cities";
import { PATHS, cityPaths, type LocalePaths } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

// Las páginas públicas del sitio. Sin lastModified: con la fecha de cada lectura
// los buscadores dejan de creerle.
const both = (paths: LocalePaths): MetadataRoute.Sitemap => {
  const es = `${SITE_URL}${paths.es}`;
  const en = `${SITE_URL}${paths.en}`;
  const alternates = { languages: { "es-CO": es, en, "x-default": es } };
  return [
    { url: es, alternates },
    { url: en, alternates },
  ];
};

export default function sitemap(): MetadataRoute.Sitemap {
  return [...Object.values(PATHS).flatMap(both), ...CITIES.flatMap((city) => both(cityPaths(city.slug))), { url: `${SITE_URL}/privacidad` }, { url: `${SITE_URL}/terminos` }];
}
