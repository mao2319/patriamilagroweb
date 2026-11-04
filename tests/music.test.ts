import { describe, expect, it } from "vitest";
import { MAX_TRACKS, musicProblem, sanitizeMusic, trackName } from "@/lib/music";

const blob = (name: string) => `https://abc.public.blob.vercel-storage.com/musica/${name}`;

describe("música de /admin", () => {
  it("solo guarda pistas MP3, OGG o WAV del Blob del proyecto, sin repetidas", () => {
    const tracks = sanitizeMusic([
      { name: "Cumbia", url: blob("a.mp3") },
      { name: "Repetida", url: blob("a.mp3") },
      { name: "Otra web", url: "https://evil.example.com/b.mp3" },
      { name: "Sin https", url: "http://abc.public.blob.vercel-storage.com/musica/c.mp3" },
      { name: "Imagen", url: blob("d.png") },
      { name: "Vallenato", url: blob("e.ogg") },
      null,
    ]);
    expect(tracks).toEqual([
      { name: "Cumbia", url: blob("a.mp3") },
      { name: "Vallenato", url: blob("e.ogg") },
    ]);
  });

  it("limita la cantidad de pistas", () => {
    const many = Array.from({ length: MAX_TRACKS + 5 }, (_, i) => ({ name: `T${i}`, url: blob(`t${i}.mp3`) }));
    expect(sanitizeMusic(many)).toHaveLength(MAX_TRACKS);
    expect(sanitizeMusic("nada")).toEqual([]);
  });

  it("usa el nombre del archivo si no se escribe uno", () => {
    expect(trackName("  ", "cumbia_de_la_plaza.mp3")).toBe("cumbia de la plaza");
    expect(trackName(" Mi   canción ")).toBe("Mi canción");
    expect(trackName("", "")).toBe("Canción");
  });

  it("rechaza formatos que Unity no lee y archivos de más de 4 MB", () => {
    expect(musicProblem(new File(["x"], "a.mp3", { type: "audio/mpeg" }))).toBeNull();
    expect(musicProblem(new File(["x"], "a.flac", { type: "audio/flac" }))).toMatch(/MP3/);
    expect(musicProblem(new File([new Uint8Array(4 * 1024 * 1024 + 1)], "a.mp3", { type: "audio/mpeg" }))).toMatch(/4 MB/);
  });
});
