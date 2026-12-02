import AboutPage, { aboutMetadata } from "@/components/pages/AboutPage";

export const metadata = aboutMetadata("es");

export default function Acerca() {
  return <AboutPage locale="es" />;
}
