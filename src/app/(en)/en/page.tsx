import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/pageMetadata";
import { PATHS } from "@/lib/routes";

const t = getDictionary("en");

export const metadata: Metadata = pageMetadata({ locale: "en", paths: PATHS.home, title: t.meta.title, description: t.meta.description, absoluteTitle: true });

// Home en inglés (título, descripción e imagen para compartir: los del layout en inglés).
export default function EnglishHome() {
  return <HomePage locale="en" />;
}
