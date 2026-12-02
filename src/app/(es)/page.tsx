import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/pageMetadata";
import { PATHS } from "@/lib/routes";

const t = getDictionary("es");

export const metadata: Metadata = pageMetadata({ locale: "es", paths: PATHS.home, title: t.meta.title, description: t.meta.description, absoluteTitle: true });

// Home en español (la versión en inglés está en /en).
export default function Home() {
  return <HomePage locale="es" />;
}
