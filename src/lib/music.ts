// Música de fondo que se sube en /admin: el juego la descarga al abrir y la
// suena al azar en todos los mapas, junto a la música propia de cada nivel
// (ver LevelMusic.cs en el proyecto Unity). Llega en /api/missions como «music».

export interface MusicTrack {
  name: string;
  url: string;
}

export const MAX_TRACKS = 12;
export const MAX_TRACK_NAME = 60;
/** Vercel limita el cuerpo de las funciones a 4,5 MB (una canción MP3 a 128 kbps de unos 4 minutos). */
export const MAX_MUSIC_BYTES = 4 * 1024 * 1024;

/** Formatos que Unity sabe leer: MP3, OGG y WAV (por la extensión del archivo). */
export const MUSIC_TYPES: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
};

const isBlobAudio = (value: unknown): value is string =>
  typeof value === "string" && /^https:\/\/[^/]+\.blob\.vercel-storage\.com\/.+\.(mp3|ogg|wav)$/i.test(value);

/** Nombre visible de la pista: sin saltos de línea, corto, y el del archivo si viene vacío. */
export function trackName(raw: unknown, fileName = ""): string {
  const text = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
  const fallback = fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  return (text || fallback || "Canción").slice(0, MAX_TRACK_NAME);
}

/** Lo guardado en el Blob: solo pistas del Blob del proyecto, sin repetidas y con un máximo. */
export function sanitizeMusic(input: unknown): MusicTrack[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const tracks: MusicTrack[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const { name, url } = item as Record<string, unknown>;
    if (!isBlobAudio(url) || seen.has(url)) continue;
    seen.add(url);
    tracks.push({ name: trackName(name), url });
    if (tracks.length >= MAX_TRACKS) break;
  }
  return tracks;
}

export function musicProblem(file: File): string | null {
  if (!MUSIC_TYPES[file.type]) return "La canción debe ser MP3, OGG o WAV.";
  if (file.size > MAX_MUSIC_BYTES) return "La canción pesa más de 4 MB (expórtala en MP3 a 128 kbps).";
  return null;
}
