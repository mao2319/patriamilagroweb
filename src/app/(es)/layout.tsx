import type { ReactNode } from "react";
import RootDocument from "@/components/RootDocument";
import { siteMetadata, siteViewport } from "@/lib/siteMetadata";
import "../globals.css";

// Layout raíz de las páginas en español (la raíz del sitio, /jugar, /admin…).
export const metadata = siteMetadata("es");
export const viewport = siteViewport;

export default function SpanishLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="es">{children}</RootDocument>;
}
