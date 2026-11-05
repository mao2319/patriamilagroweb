import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { getDictionary, pickLocale } from "@/i18n/dictionaries";
import { proxy } from "@/proxy";

const request = (path: string, headers: Record<string, string> = {}, method = "GET") =>
  new NextRequest(`https://patriamilagrogame.com${path}`, { headers, method });

const location = (response: Response | undefined) => response?.headers.get("location") ?? null;

describe("idioma de la home", () => {
  it("elige el idioma por el navegador, con español por defecto", () => {
    expect(pickLocale("en-US,en;q=0.9,es;q=0.8")).toBe("en");
    expect(pickLocale("es-CO,es;q=0.9,en;q=0.8")).toBe("es");
    expect(pickLocale("fr-FR")).toBe("es");
    expect(pickLocale(null)).toBe("es");
  });

  it("cada idioma tiene sus rutas", () => {
    expect(getDictionary("es").routes).toEqual({ home: "/", play: "/jugar" });
    expect(getDictionary("en").routes).toEqual({ home: "/en", play: "/en/play" });
  });

  it("lleva al inglés a quien tiene el navegador en inglés", () => {
    expect(location(proxy(request("/", { "accept-language": "en-US,en" })))).toBe("https://patriamilagrogame.com/en");
    expect(location(proxy(request("/jugar", { "accept-language": "en-US,en" })))).toBe("https://patriamilagrogame.com/en/play");
  });

  it("sin preferencia (buscadores) o en español, se queda en español", () => {
    expect(proxy(request("/"))).toBeUndefined();
    expect(proxy(request("/", { "accept-language": "es-CO" }))).toBeUndefined();
  });

  it("la elección del selector manda sobre el navegador", () => {
    expect(proxy(request("/", { "accept-language": "en-US", cookie: "lang=es" }))).toBeUndefined();
    expect(location(proxy(request("/", { "accept-language": "es-CO", cookie: "lang=en" })))).toBe("https://patriamilagrogame.com/en");
  });

  it("no redirige los envíos de formularios", () => {
    expect(proxy(request("/", { "accept-language": "en-US" }, "POST"))).toBeUndefined();
  });
});
