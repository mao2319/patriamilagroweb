import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale, pickLocale } from "@/i18n/dictionaries";
import { findCity } from "@/lib/cities";

// Idioma al entrar: quien eligió inglés en el selector (cookie) o tiene el
// navegador en inglés y no ha elegido, pasa de la versión en español a la
// suya. Solo en la home y el juego, y solo al abrir la página (no en envíos de
// formularios). Sin preferencia, como los buscadores, se queda en español.
const ENGLISH: Record<string, string> = { "/": "/en", "/jugar": "/en/play" };

// Una ciudad que no existe responde 404 de verdad: la página parcialmente
// prerenderizada ya habría respondido 200 antes de saberlo.
const CITY_FOLDERS = ["/ciudades/", "/en/cities/"];

export function proxy(request: NextRequest) {
  const folder = CITY_FOLDERS.find((path) => request.nextUrl.pathname.startsWith(path));
  if (folder) return findCity(request.nextUrl.pathname.slice(folder.length)) ? undefined : NextResponse.rewrite(new URL("/pagina-no-encontrada", request.url));
  if (request.method !== "GET" || request.headers.has("next-action")) return;
  const target = ENGLISH[request.nextUrl.pathname];
  if (!target) return;
  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  // En Colombia el juego va en español, aunque el navegador esté en inglés (si no se eligió otro).
  if (!isLocale(chosen) && request.headers.get("x-vercel-ip-country") === "CO") return;
  const locale = isLocale(chosen) ? chosen : pickLocale(request.headers.get("accept-language"));
  if (locale !== "en") return;
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/", "/jugar", "/ciudades/:ciudad", "/en/cities/:ciudad"],
};
