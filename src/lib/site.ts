import { CONTACT } from "@/config/contact";

// Datos del sitio para el SEO: dirección canónica, nombre, imagen para compartir
// y las palabras con las que la gente busca el juego.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://patriamilagrogame.com").replace(/\/$/, "");
export const SITE_NAME = "Firme por la Patria Game";
export const SHARE_IMAGE = { url: "/brand/escena-personajes.png", width: 1920, height: 1080, alt: "Personajes de Firme por la Patria Game: policías, presidente y sospechosos" };

export const KEYWORDS = [
  "Firme por la Patria",
  "Firme por la Patria Game",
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
  "Colombia",
  "juego para jugar gratis online",
  "juego web 3D",
  "Capital Games Colombia",
];

/** Datos estructurados (schema.org) del juego, la organización y el sitio, para Google, Bing y los asistentes de IA. */
export function structuredData() {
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
        "@type": "VideoGame",
        "@id": `${SITE_URL}/#juego`,
        name: SITE_NAME,
        alternateName: "Firme por la Patria",
        url: `${SITE_URL}/jugar`,
        image: `${SITE_URL}${SHARE_IMAGE.url}`,
        description:
          "Juego 3D gratis en el navegador: elige tu mapa y tu misión en Bogotá, Medellín, Barranquilla o Cali, sigue las pistas, persigue y captura a los sospechosos, maneja carros, motos, helicópteros y aviones.",
        genre: ["Acción", "Aventura", "Persecución"],
        gamePlatform: ["Navegador web", "iOS", "Android", "Roblox"],
        applicationCategory: "Game",
        operatingSystem: "Web, iOS, Android",
        playMode: "SinglePlayer",
        inLanguage: ["es", "en"],
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "COP", availability: "https://schema.org/InStock", url: `${SITE_URL}/jugar` },
        author: { "@id": `${SITE_URL}/#organizacion` },
        publisher: { "@id": `${SITE_URL}/#organizacion` },
        countryOfOrigin: { "@type": "Country", name: "Colombia" },
      },
    ],
  };
}
