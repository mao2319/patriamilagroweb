import type { Metadata } from "next";
import PlayPage from "@/components/game/PlayPage";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/pageMetadata";
import { PATHS } from "@/lib/routes";

const t = getDictionary("es");

export const metadata: Metadata = pageMetadata({ locale: "es", paths: PATHS.play, title: t.meta.playTitle, description: t.meta.playDescription });

export default function Jugar() {
  return <PlayPage locale="es" />;
}
