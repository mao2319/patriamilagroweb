import type { Metadata } from "next";
import PlayPage from "@/components/game/PlayPage";
import { getDictionary } from "@/i18n/dictionaries";
import { localeAlternates } from "@/lib/alternates";

const t = getDictionary("es");

export const metadata: Metadata = {
  title: t.meta.playTitle,
  description: t.meta.playDescription,
  alternates: localeAlternates("es", "play"),
};

export default function Jugar() {
  return <PlayPage locale="es" />;
}
