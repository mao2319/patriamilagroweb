import AboutPage, { aboutMetadata } from "@/components/pages/AboutPage";

export const metadata = aboutMetadata("en");

export default function EnglishAbout() {
  return <AboutPage locale="en" />;
}
