import { describe, expect, it } from "vitest";
import { DEFAULT_MISSIONS, MAX_COINS, mergeMissions, sanitizeOverride } from "@/lib/missions";

describe("misiones", () => {
  it("trae Bogotá, Medellín, Barranquilla y Cali jugables y las demás como próximamente", () => {
    const missions = mergeMissions({});
    expect(missions.map((m) => m.id)).toEqual(["bogota", "medellin", "barranquilla", "cali", "cucuta", "ibague", "pereira", "san_andres", "cartagena", "santa_marta"]);
    expect(missions.slice(0, 4).every((m) => m.status === "playable")).toBe(true);
    expect(missions.slice(4).every((m) => m.status === "soon")).toBe(true);
  });

  it("aplica lo editado en /admin sobre los valores por defecto", () => {
    const missions = mergeMissions({ bogota: { title: "Nueva", photoUrl: "https://x.public.blob.vercel-storage.com/missions/a.jpg" } });
    expect(missions[0].title).toBe("Nueva");
    expect(missions[0].mission).toBe(DEFAULT_MISSIONS[0].mission);
    expect(missions[0].photoUrl).toContain("https://");
  });

  it("los 10 mapas tienen nivel en el juego y desde /admin se pueden marcar como jugables", () => {
    expect(DEFAULT_MISSIONS.every((m) => Boolean(m.levelId))).toBe(true);
    expect(mergeMissions({ cucuta: { status: "playable" } }).find((m) => m.id === "cucuta")?.status).toBe("playable");
  });

  it("los niveles coinciden con los del juego (MissionCatalog.cs)", () => {
    expect(Object.fromEntries(DEFAULT_MISSIONS.map((m) => [m.id, m.levelId]))).toEqual({
      bogota: "bogota_plaza_central",
      medellin: "medellin_comuna13",
      barranquilla: "barranquilla_malecon",
      cali: "cali_cristo_rey",
      cucuta: "cucuta_puente_malecon",
      ibague: "ibague_ciudad_musical",
      pereira: "pereira_bolivar_desnudo",
      san_andres: "san_andres_siete_colores",
      cartagena: "cartagena_ciudad_amurallada",
      santa_marta: "santa_marta_bahia_sierra",
    });
  });

  it("descarta campos desconocidos, textos vacíos y fotos que no son https", () => {
    const clean = sanitizeOverride({ title: "  ", levelId: "hack", status: "otro", photoUrl: "javascript:alert(1)", mission: "x".repeat(900) });
    expect(clean).toEqual({ mission: "x".repeat(400) });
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
});

describe("monedas y tiempo por mapa", () => {
  it("vienen en 0 (los de fábrica del juego) y /admin los cambia", () => {
    expect(DEFAULT_MISSIONS.every((m) => m.coins === 0 && m.timeLimitSeconds === 0)).toBe(true);
    const bogota = mergeMissions({ bogota: { coins: 800, timeLimitSeconds: 900 } })[0];
    expect(bogota.coins).toBe(800);
    expect(bogota.timeLimitSeconds).toBe(900);
  });

  it("acepta monedas de 0 a 3000 y descarta lo demás", () => {
    expect(sanitizeOverride({ coins: "1200" }).coins).toBe(1200);
    expect(sanitizeOverride({ coins: "0" }).coins).toBe(0);
    expect(sanitizeOverride({ coins: String(MAX_COINS + 1) }).coins).toBeUndefined();
    expect(sanitizeOverride({ coins: "-5" }).coins).toBeUndefined();
    expect(sanitizeOverride({ coins: "12.5" }).coins).toBeUndefined();
    expect(sanitizeOverride({ coins: "" }).coins).toBeUndefined();
  });

  it("acepta tiempos de 1 a 60 minutos (en segundos) o 0 para el de fábrica", () => {
    expect(sanitizeOverride({ timeLimitSeconds: 300 }).timeLimitSeconds).toBe(300);
    expect(sanitizeOverride({ timeLimitSeconds: 0 }).timeLimitSeconds).toBe(0);
    expect(sanitizeOverride({ timeLimitSeconds: 30 }).timeLimitSeconds).toBeUndefined();
    expect(sanitizeOverride({ timeLimitSeconds: 3660 }).timeLimitSeconds).toBeUndefined();
  });
});
