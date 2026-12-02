import { CONTACT } from "@/config/contact";
import { STORE_LINKS } from "@/config/stores";
import type { Locale } from "@/i18n/dictionaries";
import type { Faq } from "@/lib/faq";
import { PATHS, type LocalePaths } from "@/lib/routes";

// Datos del sitio para el SEO: dirección canónica, nombre, imagen para compartir
// y las palabras con las que la gente busca el juego.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://patriamilagrogame.com").replace(/\/$/, "");
export const SITE_NAME = "Patria Milagro Game";
// 1200×630 y liviana: la que piden WhatsApp, Facebook y X.
export const SHARE_IMAGE = { url: "/brand/compartir.jpg", width: 1200, height: 630 };
export const OG_LOCALE: Record<Locale, string> = { es: "es_CO", en: "en_US" };

export const KEYWORDS = [
  "Patria Milagro Game",
  "PatriaMilagroGame",
  "Patria Milagro",
  "juego gratis",
  "juego en el navegador",
  "juego colombiano",
  "juego de policías y ladrones",
  "juego de persecución",
  "juego de Bogotá",
  "Medellín",
  "Barranquilla",
  "Cali",
  "Cartagena",
  "Bucaramanga",
  "Chaparral Tolima",
  "Colombia",
  "juego de Colombia en 3D",
  "juego para celular sin descargar",
  "juego para jugar gratis online",
  "juego web 3D",
  "Capital Games Colombia",
];

/** Lo mismo para la versión en inglés. */
export const KEYWORDS_EN = [
  "Patria Milagro Game",
  "PatriaMilagroGame",
  "free browser game",
  "free online game",
  "cops and robbers game",
  "police chase game",
  "Colombian video game",
  "game set in Colombia",
  "Bogotá",
  "Medellín",
  "Cartagena",
  "Bucaramanga",
  "Colombia",
  "3D web game",
  "mobile browser game",
  "play without downloading",
  "Capital Games Colombia",
];

const STORE_NAMES = { appStore: "iOS", googlePlay: "Android", roblox: "Roblox" };

/** Textos de la ficha del juego en cada idioma. */
const GAME_TEXT: Record<Locale, { description: string; genre: string[]; web: string; country: string }> = {
  es: {
    description:
      "Juego 3D gratis en el navegador: elige tu mapa y tu misión en doce ciudades de Colombia (Bogotá, Medellín, Barranquilla, Cali, Cartagena y más), sigue las pistas, persigue y captura a los sospechosos, maneja carros, motos, helicópteros y aviones.",
    genre: ["Acción", "Aventura", "Persecución"],
    web: "Navegador web",
    country: "Colombia",
  },
  en: {
    description:
      "Free 3D browser game: pick your map and mission in twelve Colombian cities (Bogotá, Medellín, Barranquilla, Cali, Cartagena and more), follow the clues, chase and catch the suspects, and drive cars, motorbikes, helicopters and planes.",
    genre: ["Action", "Adventure", "Chase"],
    web: "Web browser",
    country: "Colombia",
  },
};

/**
 * Datos estructurados (schema.org) del juego, la organización y el sitio, para
 * Google, Bing y los asistentes de IA, en el idioma de la página que los lleva.
 */
export function structuredData(locale: Locale = "es") {
  const english = locale === "en";
  const home = english ? `${SITE_URL}/en` : `${SITE_URL}/`;
  const play = english ? `${SITE_URL}/en/play` : `${SITE_URL}/jugar`;
  const text = GAME_TEXT[locale];
  // Solo las plataformas publicadas: las tiendas sin enlace son «Próximamente».
  const published = STORE_LINKS.filter((link) => link.url);
  const platforms = [text.web, ...published.map((link) => STORE_NAMES[link.id])];
  const storeUrls = published.map((link) => link.url);
  const organization = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organizacion`,
    name: CONTACT.company,
    alternateName: CONTACT.studio,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
    founder: { "@type": "Person", name: CONTACT.creator },
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: CONTACT.email, telephone: CONTACT.whatsappDisplay, availableLanguage: ["Spanish", "English"] },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#sitio`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: ["es-CO", "en"],
        publisher: { "@id": `${SITE_URL}/#organizacion` },
      },
      {
        "@type": "WebPage",
        "@id": `${home}#pagina`,
        url: home,
        name: SITE_NAME,
        inLanguage: english ? "en" : "es-CO",
        isPartOf: { "@id": `${SITE_URL}/#sitio` },
        about: { "@id": `${home}#juego` },
      },
      {
        "@type": "VideoGame",
        "@id": `${home}#juego`,
        name: SITE_NAME,
        alternateName: "PatriaMilagroGame",
        url: play,
        image: `${SITE_URL}${SHARE_IMAGE.url}`,
        description: text.description,
        genre: text.genre,
        gamePlatform: platforms,
        ...(storeUrls.length ? { sameAs: storeUrls } : {}),
        numberOfPlayers: { "@type": "QuantitativeValue", minValue: 1, maxValue: 5 },
        applicationCategory: "Game",
        operatingSystem: "Any",
        playMode: ["SinglePlayer", "CoOp"],
        inLanguage: english ? "en" : "es",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: english ? "USD" : "COP", availability: "https://schema.org/InStock", url: play },
        author: { "@id": `${SITE_URL}/#organizacion` },
        publisher: { "@id": `${SITE_URL}/#organizacion` },
        countryOfOrigin: { "@type": "Country", name: text.country },
      },
    ],
  };
}

/** Migas de pan de una página interna (inicio → …). */
export function breadcrumbs(locale: Locale, items: { name: string; paths: LocalePaths }[]) {
  const all: { name: string; paths: LocalePaths }[] = [{ name: SITE_NAME, paths: PATHS.home }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: `${SITE_URL}${item.paths[locale]}` })),
  };
}

/** Preguntas frecuentes (solo en la página que las muestra). */
export function faqData(faq: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
  };
}
