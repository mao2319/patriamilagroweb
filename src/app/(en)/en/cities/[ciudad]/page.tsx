import type { Metadata } from "next";
import CityPage, { cityMetadata, cityParams } from "@/components/pages/CityPage";

type Props = { params: Promise<{ ciudad: string }> };

export const generateStaticParams = cityParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return cityMetadata("en", (await params).ciudad);
}

export default async function EnglishCity({ params }: Props) {
  return <CityPage locale="en" slug={(await params).ciudad} />;
}
