// Frases del juego que se editan en /admin: las que dice la voz al capturar a
// un delincuente y los mensajes al acercarse a uno (cuando te ve y sale
// corriendo, y en el globo del presidente mientras lo persigue), que se suman
// a las que ya trae el juego, y lo que dice el presidente por el radio en el
// lobby, que reemplaza a los de fábrica. «{nombre}» se reemplaza por el alias
// del delincuente.

export interface GamePhrases {
  capture: string[];
  approach: string[];
  /** Mensajes del presidente en el lobby (globo del radio), en orden. Vacío: los de fábrica. */
  lobby: string[];
}

/** Lo que dice el presidente en el lobby si /admin no escribió nada (los mismos que trae el juego). */
export const DEFAULT_LOBBY_PHRASES = [
  "¡Oficial, proceda! Cambio y fuera.",
  "¡Ayúdame, vamos a capturar delincuentes en cada ciudad!",
  "¿Qué tal si empezamos por Bogotá?",
  "¿Mañana vamos a Medellín?",
];

export const NAME_TOKEN = "{nombre}";
export const MAX_PHRASES = 60;
export const MAX_PHRASE_LENGTH = 140;

export const emptyPhrases = (): GamePhrases => ({ capture: [], approach: [], lobby: [] });

/** Una frase por línea: sin vacías, sin repetidas, cortas y con un máximo. */
export function phraseLines(raw: unknown): string[] {
  const lines = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(/\r?\n/) : [];
  const clean = lines
    .filter((line): line is string => typeof line === "string")
    // Sin llaves sueltas (el juego usa string.Format): solo el {nombre}.
    .map((line) => line.replace(/\s+/g, " ").trim().slice(0, MAX_PHRASE_LENGTH))
    .filter((line) => line.length > 0 && !/[{}]/.test(line.replaceAll(NAME_TOKEN, "")));
  return [...new Set(clean)].slice(0, MAX_PHRASES);
}

export function sanitizePhrases(input: unknown): GamePhrases {
  if (!input || typeof input !== "object") return emptyPhrases();
  const value = input as Record<string, unknown>;
  return {
    capture: phraseLines(value.capture),
    approach: phraseLines(value.approach),
    // En el lobby no hay delincuente: sin «{nombre}».
    lobby: phraseLines(value.lobby).filter((line) => !line.includes(NAME_TOKEN)),
  };
}
