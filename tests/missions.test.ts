import { describe, expect, it } from "vitest";
import { DEFAULT_MISSIONS, mergeMissions, sanitizeOverride } from "@/lib/missions";
import { sanitizeMusic } from "@/lib/music";

describe("misiones", () => {
  it("trae las doce ciudades jugables, cada una con su nivel", () => {
    const missions = mergeMissions({});
    expect(missions.map((m) => m.id)).toEqual(["bogota", "medellin", "barranquilla", "cali", "cucuta", "ibague", "pereira", "san_andres", "cartagena", "santa_marta", "chaparral", "bucaramanga"]);
    expect(missions).toHaveLength(12);
    expect(missions.every((m) => m.status === "playable" && Boolean(m.levelId))).toBe(true);
  });

  it("aplica lo editado en /admin sobre los valores por defecto", () => {
    const missions = mergeMissions({ bogota: { title: "Nueva", photoUrl: "https://x.public.blob.vercel-storage.com/missions/a.jpg" } });
    expect(missions[0].title).toBe("Nueva");
    expect(missions[0].mission).toBe(DEFAULT_MISSIONS[0].mission);
    expect(missions[0].photoUrl).toContain("https://");
  });

  it("/admin puede volver a dejar un mapa en próximamente", () => {
    expect(mergeMissions({ cucuta: { status: "soon" } }).find((m) => m.id === "cucuta")?.status).toBe("soon");
  });

  it("descarta campos desconocidos, textos vacíos y fotos que no son https", () => {
    const clean = sanitizeOverride({ title: "  ", levelId: "hack", status: "otro", photoUrl: "javascript:alert(1)", mission: "x".repeat(900) });
    expect(clean).toEqual({ mission: "x".repeat(400) });
  });
});

describe("monedas y tiempo por mapa", () => {
  it("cada mapa trae 500 monedas y 10 minutos por defecto", () => {
    expect(DEFAULT_MISSIONS.every((m) => m.coins === 500 && m.timeLimitSeconds === 600)).toBe(true);
  });

  it("/admin los cambia por mapa, dentro de los límites del juego", () => {
    expect(sanitizeOverride({ coins: "800" }).coins).toBe(800);
    expect(sanitizeOverride({ coins: "0" }).coins).toBeUndefined();
    expect(sanitizeOverride({ coins: "3001" }).coins).toBeUndefined();
    expect(sanitizeOverride({ coins: "" }).coins).toBeUndefined();
    expect(sanitizeOverride({ timeLimitSeconds: 900 }).timeLimitSeconds).toBe(900);
    expect(sanitizeOverride({ timeLimitSeconds: 59 }).timeLimitSeconds).toBeUndefined();
    expect(sanitizeOverride({ timeLimitSeconds: 3601 }).timeLimitSeconds).toBeUndefined();
    const missions = mergeMissions({ cali: { coins: 50, timeLimitSeconds: 120 } });
    const cali = missions.find((m) => m.id === "cali");
    expect([cali?.coins, cali?.timeLimitSeconds]).toEqual([50, 120]);
    expect(missions.find((m) => m.id === "bogota")?.coins).toBe(500);
  });
});

describe("música de los mapas", () => {
  const url = "https://x.public.blob.vercel-storage.com/music/cancion-abc.mp3";

  it("solo acepta canciones del Blob del proyecto, con nombre y sin repetir", () => {
    expect(sanitizeMusic([{ name: " Cumbia ", url }, { name: "Otra", url }])).toEqual([{ name: "Cumbia", url }]);
    expect(sanitizeMusic([{ name: "x", url: "https://otro.com/music/a.mp3" }])).toEqual([]);
    expect(sanitizeMusic([{ name: "x", url: "https://x.public.blob.vercel-storage.com/splash/a.png" }])).toEqual([]);
    expect(sanitizeMusic([{ name: "", url }])).toEqual([]);
    expect(sanitizeMusic("nada")).toEqual([]);
  });
});

describe("delincuentes por mapa", () => {
  it("vienen 5 por defecto y en /admin se pueden poner de 1 a 8", () => {
    expect(DEFAULT_MISSIONS.every((m) => m.suspects === 5)).toBe(true);
    expect(sanitizeOverride({ suspects: "7" }).suspects).toBe(7);
    expect(sanitizeOverride({ suspects: "0" }).suspects).toBeUndefined();
    expect(sanitizeOverride({ suspects: "9" }).suspects).toBeUndefined();
    expect(sanitizeOverride({ suspects: "2.5" }).suspects).toBeUndefined();
    expect(mergeMissions({ bogota: { suspects: 3 } })[0].suspects).toBe(3);
  });

  it("en compañía vienen 20 por defecto y en /admin se pueden poner de 5 a 30", () => {
    expect(DEFAULT_MISSIONS.every((m) => m.coopSuspects === 20)).toBe(true);
    expect(sanitizeOverride({ coopSuspects: "25" }).coopSuspects).toBe(25);
    expect(sanitizeOverride({ coopSuspects: "4" }).coopSuspects).toBeUndefined();
    expect(sanitizeOverride({ coopSuspects: "31" }).coopSuspects).toBeUndefined();
    expect(mergeMissions({ bogota: { coopSuspects: 12 } })[0].coopSuspects).toBe(12);
  });
});
