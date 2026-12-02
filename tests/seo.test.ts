import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { getDictionary } from "@/i18n/dictionaries";
import { CITIES } from "@/lib/cities";
import { DEFAULT_MISSIONS } from "@/lib/missions";
import { structuredData } from "@/lib/site";

describe("SEO", () => {
  it("cada misión tiene su página de ciudad en los dos idiomas", () => {
    expect(CITIES.map((city) => city.id).sort()).toEqual(DEFAULT_MISSIONS.map((mission) => mission.id).sort());
    expect(new Set(CITIES.map((city) => city.slug)).size).toBe(CITIES.length);
    for (const city of CITIES) {
      expect(city.text.es.places).toHaveLength(city.text.en.places.length);
      expect(city.name).toBe(DEFAULT_MISSIONS.find((mission) => mission.id === city.id)?.city);
    }
  });

  it("títulos y descripciones caben en el resultado del buscador", () => {
    for (const locale of ["es", "en"] as const) {
      const { meta, pages } = getDictionary(locale);
      expect(meta.title.length).toBeLessThanOrEqual(60);
      for (const text of [meta.description, meta.playDescription, pages.aboutDescription, pages.citiesDescription, ...CITIES.map((city) => city.text[locale].summary)]) {
        expect(text.length, text).toBeLessThanOrEqual(165);
      }
    }
  });

  it("el sitemap trae cada página una vez, con las ciudades", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toContain("https://patriamilagrogame.com/ciudades/medellin");
    expect(urls).toContain("https://patriamilagrogame.com/en/cities/san-andres");
  });

  it("no anuncia tiendas sin publicar", () => {
    const game = structuredData("es")["@graph"].find((item) => item["@type"] === "VideoGame");
    expect(game).toMatchObject({ gamePlatform: ["Navegador web"] });
  });
});
