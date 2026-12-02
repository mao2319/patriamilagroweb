import Link from "next/link";
import InfoPage, { PlayButton } from "@/components/InfoPage";
import JsonLd from "@/components/JsonLd";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
import { CITIES } from "@/lib/cities";
import { pageMetadata } from "@/lib/pageMetadata";
import { PATHS, cityPaths } from "@/lib/routes";
import { breadcrumbs } from "@/lib/site";

export function citiesMetadata(locale: Locale) {
  const { citiesTitle: title, citiesDescription: description } = getDictionary(locale).pages;
  return pageMetadata({ locale, paths: PATHS.cities, title, description });
}

// Todas las ciudades del juego, con enlace a la página de cada una.
export default function CitiesPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <InfoPage t={t} paths={PATHS.cities} title={t.pages.citiesTitle} lead={t.pages.citiesLead}>
      <JsonLd data={breadcrumbs(locale, [{ name: t.pages.cities, paths: PATHS.cities }])} />
      <ul className="grid gap-4 sm:grid-cols-2">
        {CITIES.map((city) => (
          <li key={city.id} className="flex flex-col gap-2 rounded-3xl bg-surface p-5">
            <h2 className="font-display text-2xl">
              <Link href={cityPaths(city.slug)[locale]} prefetch={false} className="hover:underline">
                {city.name}
              </Link>
            </h2>
            <p className="text-muted">{city.text[locale].summary}</p>
          </li>
        ))}
      </ul>
      <PlayButton t={t} />
    </InfoPage>
  );
}
