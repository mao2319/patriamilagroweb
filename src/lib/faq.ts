import type { Locale } from "@/i18n/dictionaries";

// Preguntas frecuentes (en «Acerca del juego») y controles (bajo el juego). Los
// controles son los de GameInput.cs en el proyecto de Unity.

export interface Faq {
  question: string;
  answer: string;
}

export const FAQ: Record<Locale, Faq[]> = {
  es: [
    { question: "¿Qué es Patria Milagro Game?", answer: "Es un videojuego 3D de persecución, de policías y ladrones, ambientado en doce ciudades de una Colombia ficticia. Sigues pistas, persigues y capturas sospechosos antes de que se acabe el tiempo. Lo hace Capital Games Colombia." },
    { question: "¿Es gratis?", answer: "Sí. La versión web es gratuita y las monedas de la tienda se ganan jugando." },
    { question: "¿Hay que descargar o instalar algo?", answer: "No hay que instalar nada: se abre en el navegador. La primera vez carga unos 31 MB, así que conviene usar wifi." },
    { question: "¿Funciona en el celular?", answer: "Sí, en horizontal o vertical y con controles táctiles. Necesita un navegador actualizado con WebGL 2, como Chrome, Edge, Firefox o Safari." },
    { question: "¿En qué ciudades se juega?", answer: "Bogotá, Medellín, Barranquilla, Cali, Cúcuta, Ibagué, Pereira, San Andrés, Cartagena, Santa Marta, Chaparral y Bucaramanga." },
    { question: "¿Se puede jugar con amigos?", answer: "Sí. Hay salas en línea de hasta 5 jugadores, y se puede retar a un amigo con un enlace." },
    { question: "¿Necesito una cuenta?", answer: "No. La cuenta es opcional: con tu correo y un código guardas el progreso y sigues en otro dispositivo." },
    { question: "¿Está en iPhone, Android o Roblox?", answer: "Se juega en el navegador, también desde el celular. Las versiones para tiendas se anuncian en la página de inicio cuando se publican." },
    { question: "¿Representa a personas o hechos reales?", answer: "Las ciudades se inspiran en lugares reales de Colombia. Los personajes, los sospechosos y los hechos son ficticios." },
  ],
  en: [
    { question: "What is Patria Milagro Game?", answer: "It is a 3D cops-and-robbers chase game set in twelve cities of a fictional Colombia. You follow clues, then chase and catch suspects before time runs out. It is made by Capital Games Colombia." },
    { question: "Is it free?", answer: "Yes. The web version is free, and the shop's coins are earned by playing." },
    { question: "Do I need to download or install anything?", answer: "There is nothing to install: it opens in the browser. The first time it loads about 31 MB, so Wi-Fi is recommended." },
    { question: "Does it work on mobile?", answer: "Yes, in landscape or portrait and with touch controls. It needs an up-to-date browser with WebGL 2, such as Chrome, Edge, Firefox or Safari." },
    { question: "Which cities can I play in?", answer: "Bogotá, Medellín, Barranquilla, Cali, Cúcuta, Ibagué, Pereira, San Andrés, Cartagena, Santa Marta, Chaparral and Bucaramanga." },
    { question: "Can I play with friends?", answer: "Yes. There are online rooms for up to 5 players, and you can challenge a friend with a link." },
    { question: "Do I need an account?", answer: "No. The account is optional: with your email and a code you save your progress and continue on another device." },
    { question: "Is it on iPhone, Android or Roblox?", answer: "You play in the browser, on your phone too. Store versions are announced on the home page when they are released." },
    { question: "Does it depict real people or events?", answer: "The cities are inspired by real places in Colombia. The characters, suspects and events are fictional." },
  ],
};

export const CONTROLS: Record<Locale, [action: string, keys: string][]> = {
  es: [
    ["Moverse", "WASD o flechas"],
    ["Correr", "Shift o C"],
    ["Saltar", "Espacio"],
    ["Acción: capturar, revisar pistas, abrir, subirse", "E"],
    ["Puño y patada", "F y G"],
    ["Disparar y cambiar arma", "Q y X"],
    ["Pedir policía, apoyo aéreo o avión", "1, 2 y 3"],
    ["Despegar y aterrizar", "T y L"],
    ["Ayuda y pausa", "H y Esc"],
  ],
  en: [
    ["Move", "WASD or arrow keys"],
    ["Run", "Shift or C"],
    ["Jump", "Space"],
    ["Action: catch, check clues, open, get in", "E"],
    ["Punch and kick", "F and G"],
    ["Shoot and switch weapon", "Q and X"],
    ["Call police, air support or the jet", "1, 2 and 3"],
    ["Take off and land", "T and L"],
    ["Help and pause", "H and Esc"],
  ],
};
