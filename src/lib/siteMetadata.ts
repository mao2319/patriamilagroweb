import type { Metadata, Viewport } from "next";
import { CONTACT } from "@/config/contact";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
import { KEYWORDS, KEYWORDS_EN, SHARE_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

// SEO común de cada idioma: título y descripción, imagen para compartir (redes y
// chats), indexación para Google y Bing, y verificación de Search Console y Bing
// Webmaster (sus códigos van en variables de entorno). La dirección canónica y
// la del otro idioma (hreflang) las pone cada página.
const verification: Metadata["verification"] = {
  google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
  other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
};

const OG_LOCALE: Record<Locale, string> = { es: "es_CO", en: "en_US" };

export function siteMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale);
  const other: Locale = locale === "es" ? "en" : "es";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s · ${SITE_NAME}` },
    description: t.meta.description,
    applicationName: SITE_NAME,
    keywords: locale === "es" ? KEYWORDS : KEYWORDS_EN,
    authors: [{ name: CONTACT.creator }],
    creator: CONTACT.company,
    publisher: CONTACT.company,
    category: "games",
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: [OG_LOCALE[other]],
      siteName: SITE_NAME,
      title: t.meta.title,
      description: t.meta.description,
      images: [{ ...SHARE_IMAGE, alt: t.meta.shareImageAlt }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: [SHARE_IMAGE.url] },
    // En iPhone, agregado a la pantalla de inicio, abre como app: sin las barras de Safari.
    appleWebApp: { capable: true, title: "Patria Milagro Game", statusBarStyle: "black-translucent" },
    other: { "apple-mobile-web-app-capable": "yes" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    verification,
  };
}

export const siteViewport: Viewport = {
  themeColor: "#0b1f3a",
  // El juego usa toda la pantalla, también bajo la muesca (los controles respetan los bordes seguros).
  viewportFit: "cover",
};
