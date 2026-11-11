import { describe, expect, it } from "vitest";
import { DEFAULT_COOP_ALIASES, DEFAULT_INVITE_PHRASES, DEFAULT_LOBBY_PHRASES, MAX_ALIAS_LENGTH, MAX_PHRASE_LENGTH, MAX_PHRASES, aliasLines, coopAliases, emptyPhrases, inviteMessages, phraseLines, sanitizePhrases } from "@/lib/phrases";

describe("frases de los delincuentes", () => {
  it("una por línea, sin vacías ni repetidas", () => {
    expect(phraseLines("¡Hola, {nombre}!\n\n  ¡Quieto!  \n¡Quieto!")).toEqual(["¡Hola, {nombre}!", "¡Quieto!"]);
  });

  it("descarta llaves que no sean {nombre} y corta las largas", () => {
    expect(phraseLines("¡{0} cayó!\n¡{otro}!\n¡Bien, {nombre}!")).toEqual(["¡Bien, {nombre}!"]);
    expect(phraseLines("a".repeat(400))[0]).toHaveLength(MAX_PHRASE_LENGTH);
  });

  it("guarda un máximo y tolera datos raros", () => {
    const many = Array.from({ length: 100 }, (_, i) => `Frase ${i}`).join("\n");
    expect(phraseLines(many)).toHaveLength(MAX_PHRASES);
    expect(sanitizePhrases(null)).toEqual({ capture: [], approach: [], lobby: [], aliases: [], invite: [] });
    expect(sanitizePhrases({ capture: ["Uno", 3], approach: "Dos" })).toEqual({ capture: ["Uno"], approach: ["Dos"], lobby: [], aliases: [], invite: [] });
  });

  it("los mensajes del lobby van en orden y sin {nombre}", () => {
    expect(sanitizePhrases({ lobby: "¿Qué tal si empezamos por Bogotá?\n¡Hola, {nombre}!\n¿Mañana vamos a Medellín?" }).lobby).toEqual([
      "¿Qué tal si empezamos por Bogotá?",
      "¿Mañana vamos a Medellín?",
    ]);
    expect(DEFAULT_LOBBY_PHRASES).toHaveLength(4);
  });
});

describe("alias de los delincuentes en compañía", () => {
  it("vienen 40 o más de fábrica, sin repetirse", () => {
    expect(DEFAULT_COOP_ALIASES.length).toBeGreaterThanOrEqual(40);
    expect(new Set(DEFAULT_COOP_ALIASES).size).toBe(DEFAULT_COOP_ALIASES.length);
    expect(coopAliases(emptyPhrases())).toEqual(DEFAULT_COOP_ALIASES);
  });

  it("los de /admin reemplazan a los de fábrica: uno por línea, cortos y sin repetir", () => {
    const aliases = aliasLines("El Uno\n\nEl Uno\n{nombre} malo\n" + "x".repeat(50));
    expect(aliases).toEqual(["El Uno", "x".repeat(MAX_ALIAS_LENGTH)]);
    expect(coopAliases({ ...emptyPhrases(), aliases: ["Solo"] })).toEqual(["Solo"]);
    expect(sanitizePhrases({ aliases: "A\nB" }).aliases).toEqual(["A", "B"]);
  });

  it("los mensajes para retar a un amigo: los del admin o los de fábrica, sin {nombre}", () => {
    const phrases = sanitizePhrases({ invite: "¿Tienes miedo de jugar?\n¡Hola, {nombre}!\n¡Te veo la cara de miedo que tienes!" });
    expect(phrases.invite).toEqual(["¿Tienes miedo de jugar?", "¡Te veo la cara de miedo que tienes!"]);
    expect(inviteMessages(phrases)).toEqual(phrases.invite);
    expect(inviteMessages(emptyPhrases())).toEqual(DEFAULT_INVITE_PHRASES);
    expect(DEFAULT_INVITE_PHRASES).toContain("¿Tienes miedo de jugar?");
  });
});
