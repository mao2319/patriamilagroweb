import { CONTACT } from "@/config/contact";
import type { Locale } from "@/i18n/dictionaries";

// Datos del sitio para el SEO: dirección canónica, nombre, imagen para compartir
// y las palabras con las que la gente busca el juego.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://patriamilagrogame.com").replace(/\/$/, "");
export const SITE_NAME = "Patria Milagro Game";
export const SHARE_IMAGE = { url: "/brand/escena-personajes.png", width: 1920, height: 1080, alt: "Personajes de Patria Milagro Game: policías, presidente y sospechosos" };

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

/** Textos de la ficha del juego en cada idioma. */
const GAME_TEXT: Record<Locale, { description: string; genre: string[]; platforms: string[]; country: string }> = {
  es: {
    description:
      "Juego 3D gratis en el navegador: elige tu mapa y tu misión en doce ciudades de Colombia (Bogotá, Medellín, Barranquilla, Cali, Cartagena y más), sigue las pistas, persigue y captura a los sospechosos, maneja carros, motos, helicópteros y aviones.",
    genre: ["Acción", "Aventura", "Persecución"],
    platforms: ["Navegador web", "iOS", "Android", "Roblox"],
    country: "Colombia",
  },
  en: {
    description:
      "Free 3D browser game: pick your map and mission in twelve Colombian cities (Bogotá, Medellín, Barranquilla, Cali, Cartagena and more), follow the clues, chase and catch the suspects, and drive cars, motorbikes, helicopters and planes.",
    genre: ["Action", "Adventure", "Chase"],
    platforms: ["Web browser", "iOS", "Android", "Roblox"],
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
  const organization = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organizacion`,
    name: CONTACT.company,
    alternateName: CONTACT.studio,
    url: SITE_URL,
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
        gamePlatform: text.platforms,
        applicationCategory: "Game",
        operatingSystem: "Web, iOS, Android",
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
