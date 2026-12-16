// WhatsApp de ayuda (portal y botón «Ayuda» del juego) y su mensaje; se cambian en /admin.

export interface ContactSettings {
  whatsappNumber: string;
  helpMessage: string;
}

export const DEFAULT_HELP_MESSAGE = "Hola, necesito ayuda con el juego Patria Milagro Game, soy {nombre} desde {pais}.";
export const defaultContact = (): ContactSettings => ({ whatsappNumber: "573016226348", helpMessage: DEFAULT_HELP_MESSAGE });
export function sanitizeContact(value: unknown): ContactSettings {
  const record = (value ?? {}) as Record<string, unknown>;
  const digits = typeof record.whatsappNumber === "string" ? record.whatsappNumber.replace(/\D/g, "") : "";
  const message = typeof record.helpMessage === "string" ? record.helpMessage.trim().slice(0, 300) : "";
  const fallback = defaultContact();
  return { whatsappNumber: digits.length >= 8 && digits.length <= 15 ? digits : fallback.whatsappNumber, helpMessage: message || fallback.helpMessage };
}
