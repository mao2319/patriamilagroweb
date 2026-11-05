import type { ReactNode } from "react";
import { Geist, Lilita_One } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import type { Locale } from "@/i18n/dictionaries";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Letra de juego para títulos y botones grandes.
const display = Lilita_One({
  variable: "--font-display-face",
  weight: "400",
  subsets: ["latin"],
});

// <html> y <body> de los dos layouts raíz (español e inglés). Cada uno declara su
// idioma en <html lang>: lo leen los buscadores, los lectores de pantalla y el
// juego de Unity (elige su idioma con ese atributo).
export default function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale === "es" ? "es-CO" : "en"} className={`${geistSans.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        {/* Visitas y páginas vistas (panel Analytics de Vercel). */}
        <Analytics />
      </body>
    </html>
  );
}
