"use server";

import { headers } from "next/headers";
import { saveAdRequest, requestLogoProblem } from "@/lib/adRequests";
import { CONTACT } from "@/config/contact";
import { getDictionary, isLocale, DEFAULT_LOCALE } from "@/i18n/dictionaries";

export interface AdRequestState {
  ok?: boolean;
  message?: string;
  /** Enlace de WhatsApp con el mensaje listo (empresa, ciudad y logo). */
  whatsapp?: string;
}

// Freno sencillo para el formulario público: pocas solicitudes por conexión.
const recent = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function tooMany(key: string): boolean {
  const now = Date.now();
  const times = (recent.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  times.push(now);
  recent.set(key, times);
  return times.length > MAX_PER_WINDOW;
}

/** Solicitud de pauta del home: guarda empresa, ciudad y logo, y arma el mensaje de WhatsApp. */
export async function requestAd(_: AdRequestState, form: FormData): Promise<AdRequestState> {
  // Los mensajes salen en el idioma de la página desde la que se envió.
  const lang = form.get("lang");
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = getDictionary(locale).home.ads.form;
  // Campo trampa: las personas no lo ven ni lo llenan.
  if (String(form.get("sitio") ?? "")) return { message: t.errors.failed };
  const company = String(form.get("company") ?? "")
    .trim()
    .slice(0, 80);
  const city = String(form.get("city") ?? "")
    .trim()
    .slice(0, 60);
  if (company.length < 2) return { message: t.errors.company };
  if (city.length < 2) return { message: t.errors.city };
  const logo = form.get("logo");
  const file = logo instanceof File && logo.size > 0 ? logo : null;
  if (file) {
    const problem = requestLogoProblem(file);
    // El detalle de la validación está en español; en inglés, el aviso general.
    if (problem) return { message: locale === "es" ? problem : t.errors.logo };
  }
  const from = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooMany(from))
    return {
      message: t.errors.tooMany,
    };

  let logoUrl: string | null = null;
  try {
    logoUrl = (await saveAdRequest(company, city, file)).logoUrl;
  } catch (error) {
    // Si no se pudo guardar, igual se arma el mensaje (el logo se manda por el chat).
    console.error("[pauta]", error);
  }
  const lines = [
    t.request.intro.replace("{studio}", CONTACT.company),
    `${t.request.company}: ${company}`,
    `${t.request.city}: ${city}`,
    `${t.request.logo}: ${logoUrl ?? t.request.logoLater}`,
  ];
  return {
    ok: true,
    message: t.done,
    whatsapp: `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`,
  };
}
