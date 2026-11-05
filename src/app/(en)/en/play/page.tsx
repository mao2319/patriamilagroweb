import type { Metadata } from "next";
import PlayPage from "@/components/game/PlayPage";
import { getDictionary } from "@/i18n/dictionaries";
import { localeAlternates } from "@/lib/alternates";

const t = getDictionary("en");

export const metadata: Metadata = {
  title: t.meta.playTitle,
  description: t.meta.playDescription,
  alternates: localeAlternates("en", "play"),
};

export default function EnglishPlay() {
  return <PlayPage locale="en" />;
}
