import { afterEach, describe, expect, it, vi } from "vitest";
import { ACTIONS, MAX_PLAYERS, realtimeConfig, validLevel } from "@/lib/coop";

describe("salas en compañía", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("caben hasta 5 jugadores por sala", () => {
    expect(MAX_PLAYERS).toBe(5);
    expect(ACTIONS).toEqual(["open", "join", "beat", "leave"]);
  });

  it("acepta solo ids de mapa y misión con forma válida", () => {
    expect(validLevel("bogota")).toBe(true);
    expect(validLevel("medellin_comuna13")).toBe(true);
    expect(validLevel("x'; drop table coop_rooms")).toBe(false);
    expect(validLevel("")).toBe(false);
    expect(validLevel(7)).toBe(false);
  });

  it("arma la conexión a Realtime solo con la llave publicable", () => {
    vi.stubEnv("SUPABASE_URL", "https://abc.supabase.co/");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
    expect(realtimeConfig()).toBeNull();
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_x");
    expect(realtimeConfig()).toEqual({ url: "wss://abc.supabase.co/realtime/v1/websocket", key: "sb_publishable_x" });
  });
});
