import type { Metadata } from "next";
import Link from "next/link";
import RootDocument from "@/components/RootDocument";
import "./globals.css";

export const metadata: Metadata = {
  title: "Página no encontrada · Page not found",
  robots: { index: false, follow: true },
};

// 404 de todo el sitio, en los dos idiomas (hay un layout raíz por idioma, así
// que no hay uno común donde armarla).
export default function GlobalNotFound() {
  return (
    <RootDocument locale="es">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <p className="font-display text-7xl text-accent">404</p>
        <h1 className="font-display text-4xl">Esta página no existe</h1>
        <p lang="en" className="text-lg text-muted">
          This page doesn&apos;t exist.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="game-button inline-flex min-h-14 items-center rounded-2xl border-4 border-white bg-accent px-8 font-display text-2xl uppercase text-accent-ink">
            Ir al inicio
          </Link>
          <Link href="/en" lang="en" className="inline-flex min-h-14 items-center rounded-2xl border-2 border-foreground/70 px-7 text-lg font-bold">
            Go to the English site
          </Link>
        </div>
      </main>
    </RootDocument>
  );
}
