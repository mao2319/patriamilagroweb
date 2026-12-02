import type { Metadata } from "next";
import CityPage, { cityMetadata, cityParams } from "@/components/pages/CityPage";

type Props = { params: Promise<{ ciudad: string }> };

export const generateStaticParams = cityParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return cityMetadata("es", (await params).ciudad);
}

export default async function Ciudad({ params }: Props) {
  return <CityPage locale="es" slug={(await params).ciudad} />;
}
