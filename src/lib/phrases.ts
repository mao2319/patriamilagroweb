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
  /** Alias para los delincuentes de más en las partidas en compañía. Vacío: los de fábrica. */
  aliases: string[];
  /** Mensajes para retar a un amigo (sale uno al azar cada vez). Vacío: los de fábrica. */
  invite: string[];
}

/** Mensajes de fábrica para retar a un amigo (uno al azar en cada invitación). */
export const DEFAULT_INVITE_PHRASES = [
  "¿Tienes miedo de jugar?",
  "¡Te veo la cara de miedo que tienes!",
  "¿Te atreves a superarme?",
  "Apuesto a que no capturas más delincuentes que yo.",
];

/** Los mensajes para invitar que usa el juego: los de /admin o, si no hay, los de fábrica. */
export const inviteMessages = (phrases: GamePhrases): string[] => (phrases.invite.length ? phrases.invite : DEFAULT_INVITE_PHRASES);

/** Mensajes para invitar: sin «{nombre}» (no hay delincuente). */
export const inviteLines = (raw: unknown): string[] => phraseLines(raw).filter((line) => !line.includes(NAME_TOKEN));

/** Alias de fábrica para los delincuentes de las partidas en compañía (ficticios, sin repetirse). */
export const DEFAULT_COOP_ALIASES = [
  "El Chivo", "La Sombra", "El Mono Fino", "Pata de Cabra", "La Comadreja", "Mano de Seda",
  "El Ratón Veloz", "La Garrapata", "El Zorro Rojo", "Cara de Papa", "El Calvo Loco", "La Lagartija",
  "El Burro Mañoso", "Don Chancleta", "La Pulga", "El Sapo Verde", "El Grillo", "La Iguana",
  "El Cuervo", "Pies Ligeros", "El Bigotes", "La Avispa", "El Pelucas", "Doña Tijera",
  "El Canguro", "La Ardilla", "El Murciélago", "El Camaleón", "Cachetes", "El Flaco Bandido",
  "La Liebre", "El Mapache", "El Gallo Fino", "Ojos de Búho", "El Chigüiro", "La Guacamaya",
  "El Armadillo", "Bolsillos", "El Escurridizo", "El Trompo", "La Tarántula", "El Tucán",
];

/** Alias en compañía: hasta 30 caracteres, sin «{nombre}». */
export const MAX_ALIAS_LENGTH = 30;

export function aliasLines(raw: unknown): string[] {
  return phraseLines(raw)
    .filter((line) => !line.includes(NAME_TOKEN))
    .map((line) => line.slice(0, MAX_ALIAS_LENGTH).trim())
    .filter((line, index, all) => line.length > 0 && all.indexOf(line) === index);
}

/** Los alias que usa el juego: los de /admin o, si no hay, los de fábrica. */
export const coopAliases = (phrases: GamePhrases): string[] => (phrases.aliases.length ? phrases.aliases : DEFAULT_COOP_ALIASES);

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

export const emptyPhrases = (): GamePhrases => ({ capture: [], approach: [], lobby: [], aliases: [], invite: [] });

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
    aliases: aliasLines(value.aliases),
    invite: inviteLines(value.invite),
  };
}
