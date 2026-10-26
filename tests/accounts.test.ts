import { describe, expect, it } from "vitest";
import { CODE_MINUTES, cleanEmail, codeEmail, validCode, validEmail } from "@/lib/accounts";

describe("cuentas con correo", () => {
  it("limpia y revisa el correo", () => {
    expect(cleanEmail("  Ana@Correo.COM ")).toBe("ana@correo.com");
    expect(validEmail("ana@correo.com")).toBe(true);
    expect(validEmail("ana@correo")).toBe(false);
    expect(validEmail("sin arroba.com")).toBe(false);
  });

  it("el código son 6 dígitos", () => {
    expect(validCode("012345")).toBe(true);
    expect(validCode(" 123456 ")).toBe(true);
    expect(validCode("12345")).toBe(false);
    expect(validCode("12a456")).toBe(false);
    expect(validCode(123456)).toBe(false);
  });

  it("el correo lleva el código y el vencimiento", () => {
    const mail = codeEmail("482913");
    expect(mail.subject).toContain("482913");
    expect(mail.html).toContain("482913");
    expect(mail.text).toContain(`${CODE_MINUTES} minutos`);
  });
});
