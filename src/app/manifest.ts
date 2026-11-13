import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

// Manifiesto web: nombre, colores e ícono cuando se agrega el sitio a la pantalla de
// inicio. Instalado, abre directo el juego a pantalla completa (horizontal o vertical): sin
// pestañas, buscador ni barras del navegador (en iPhone es la única forma de quitarlas).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Patria Milagro Game",
    description: "Juego 3D gratis en el navegador: persigue y captura a los sospechosos en Bogotá, Medellín, Barranquilla, Cali, Cúcuta, Ibagué, Pereira, San Andrés, Cartagena, Santa Marta, Chaparral y Bucaramanga.",
    start_url: "/jugar",
    display: "fullscreen",
    display_override: ["fullscreen", "standalone"],
    orientation: "any",
    background_color: "#0b1f3a",
    theme_color: "#0b1f3a",
    lang: "es-CO",
    categories: ["games", "entertainment"],
    // El presidente (personaje principal) en un círculo dorado: el mismo ícono de la pestaña.
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
    ],
  };
}
