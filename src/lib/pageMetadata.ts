import type { Metadata } from "next";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
import type { LocalePaths } from "@/lib/routes";
import { OG_LOCALE, SHARE_IMAGE, SITE_NAME } from "@/lib/site";

interface PageMetadata {
  locale: Locale;
  paths: LocalePaths;
  title: string;
  description: string;
  /** El título ya trae el nombre del juego (no se le agrega). */
  absoluteTitle?: boolean;
}

/**
 * Metadatos de una página: título y descripción (también al compartirla), su
 * dirección canónica y la del otro idioma (hreflang). Next reemplaza openGraph
 * entero, no lo mezcla con el del layout: por eso aquí van todos sus campos.
 */
export function pageMetadata({ locale, paths, title, description, absoluteTitle = false }: PageMetadata): Metadata {
  const other: Locale = locale === "es" ? "en" : "es";
  const shared = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  const image = { ...SHARE_IMAGE, alt: getDictionary(locale).meta.shareImageAlt };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: paths[locale], languages: { "es-CO": paths.es, en: paths.en, "x-default": paths.es } },
    openGraph: {
      type: "website",
      url: paths[locale],
      locale: OG_LOCALE[locale],
      alternateLocale: [OG_LOCALE[other]],
      siteName: SITE_NAME,
      title: shared,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: shared, description, images: [image] },
  };
}
