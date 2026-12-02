import CitiesPage, { citiesMetadata } from "@/components/pages/CitiesPage";

export const metadata = citiesMetadata("es");

export default function Ciudades() {
  return <CitiesPage locale="es" />;
}
