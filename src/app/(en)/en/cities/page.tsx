import CitiesPage, { citiesMetadata } from "@/components/pages/CitiesPage";

export const metadata = citiesMetadata("en");

export default function EnglishCities() {
  return <CitiesPage locale="en" />;
}
