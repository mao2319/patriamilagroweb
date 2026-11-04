// Canciones de fondo que se suben en /admin. El juego las descarga y suenan al
// azar en todos los mapas, junto con las que ya trae de fábrica.

export interface MusicTrack {
  name: string;
  url: string;
}

export const MAX_TRACKS = 30;
export const MAX_TRACK_BYTES = 20 * 1024 * 1024;
/** Formatos que el juego sabe reproducir en el navegador. */
export const MUSIC_TYPES = ["audio/mpeg", "audio/ogg", "audio/wav", "audio/x-wav"];
export const MUSIC_PREFIX = "music/";

const isMusicUrl = (value: unknown): value is string =>
  typeof value === "string" && /^https:\/\/[^/]+\.blob\.vercel-storage\.com\/music\//.test(value);

export function cleanTrackName(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, 80) : "";
}

/** Solo canciones del Blob del proyecto, con nombre y sin repetidas. */
export function sanitizeMusic(input: unknown): MusicTrack[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const tracks: MusicTrack[] = [];
  for (const item of input) {
    const { name, url } = (item ?? {}) as Record<string, unknown>;
    const clean = cleanTrackName(name);
    if (!clean || !isMusicUrl(url) || seen.has(url)) continue;
    seen.add(url);
    tracks.push({ name: clean, url });
  }
  return tracks.slice(0, MAX_TRACKS);
}
