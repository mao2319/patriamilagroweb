import type { Metadata } from "next";
import PlayPage from "@/components/game/PlayPage";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/pageMetadata";
import { PATHS } from "@/lib/routes";

const t = getDictionary("en");

export const metadata: Metadata = pageMetadata({ locale: "en", paths: PATHS.play, title: t.meta.playTitle, description: t.meta.playDescription });

export default function EnglishPlay() {
  return <PlayPage locale="en" />;
}
