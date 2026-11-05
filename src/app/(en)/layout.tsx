import type { ReactNode } from "react";
import RootDocument from "@/components/RootDocument";
import { siteMetadata, siteViewport } from "@/lib/siteMetadata";
import "../globals.css";

// Layout raíz de las páginas en inglés (/en, /en/play).
export const metadata = siteMetadata("en");
export const viewport = siteViewport;

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
