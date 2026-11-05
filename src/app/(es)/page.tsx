import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";
import { localeAlternates } from "@/lib/alternates";

export const metadata: Metadata = {
  alternates: localeAlternates("es", "home"),
};

// Home en español (la versión en inglés está en /en).
export default function Home() {
  return <HomePage locale="es" />;
}
