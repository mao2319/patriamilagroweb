import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";
import { getDictionary } from "@/i18n/dictionaries";
import { localeAlternates } from "@/lib/alternates";

const t = getDictionary("en");

export const metadata: Metadata = {
  title: { absolute: t.meta.title },
  alternates: localeAlternates("en", "home"),
};

// Home en inglés (título, descripción e imagen para compartir: los del layout en inglés).
export default function EnglishHome() {
  return <HomePage locale="en" />;
}
