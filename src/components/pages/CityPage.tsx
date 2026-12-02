import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import InfoPage, { Facts, PlayButton, Section } from "@/components/InfoPage";
import JsonLd from "@/components/JsonLd";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
import { CITIES, findCity } from "@/lib/cities";
import { getPublicContent } from "@/lib/missionStore";
import { pageMetadata } from "@/lib/pageMetadata";
import { PATHS, cityPaths } from "@/lib/routes";
import { breadcrumbs } from "@/lib/site";

export const cityParams = () => CITIES.map((city) => ({ ciudad: city.slug }));

export function cityMetadata(locale: Locale, slug: string): Metadata {
  const city = findCity(slug);
  if (!city) return { robots: { index: false } };
  const t = getDictionary(locale);
  return pageMetadata({ locale, paths: cityPaths(slug), title: t.pages.cityTitle.replace("{city}", city.name), description: city.text[locale].summary });
}

// Una ciudad del juego: cómo es su mapa, qué lugares tiene y su misión (los
// números salen de /admin).
export default async function CityPage({ locale, slug }: { locale: Locale; slug: string }) {
  const city = findCity(slug);
  if (!city) notFound();
  const t = getDictionary(locale);
  const text = city.text[locale];
  const { missions } = await getPublicContent();
  const mission = missions.find((item) => item.id === city.id);
  const fill = (value: string) => value.replace("{city}", city.name);

  return (
    <InfoPage t={t} paths={cityPaths(slug)} title={fill(t.pages.cityHeading)} lead={text.summary}>
      <JsonLd data={breadcrumbs(locale, [{ name: t.pages.cities, paths: PATHS.cities }, { name: city.name, paths: cityPaths(slug) }])} />
      {mission?.photoUrl && (
        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border-4 border-game-violet">
          <Image src={mission.photoUrl} alt={fill(t.pages.photoAlt)} fill priority sizes="(max-width: 1024px) 100vw, 960px" className="object-cover" />
        </div>
      )}
      {mission?.status === "playable" && (
        <div className="flex flex-col gap-3">
          <PlayButton t={t} levelId={mission.levelId} />
          <p className="text-muted">{fill(t.pages.cityHow)}</p>
        </div>
      )}
      <Section title={t.pages.cityAbout}>
        {text.about.map((paragraph) => (
          <p key={paragraph} className="max-w-3xl leading-relaxed">
            {paragraph}
          </p>
        ))}
      </Section>
      <Section title={t.pages.cityPlaces}>
        <ul className="grid list-disc gap-x-8 gap-y-2 pl-6 sm:grid-cols-2">
          {text.places.map((place) => (
            <li key={place}>{place}</li>
          ))}
        </ul>
      </Section>
      {mission && (
        <Section title={t.pages.cityFacts}>
          <Facts
            items={[
              [t.pages.citySolo, mission.suspects],
              [t.pages.cityCoop, mission.coopSuspects],
              [t.pages.cityTime, `${Math.round(mission.timeLimitSeconds / 60)} ${t.pages.minutes}`],
            ]}
          />
        </Section>
      )}
      <Section title={t.pages.otherCities}>
        <ul className="flex flex-wrap gap-3">
          {CITIES.filter((other) => other.id !== city.id).map((other) => (
            <li key={other.id}>
              <Link href={cityPaths(other.slug)[locale]} prefetch={false} className="inline-flex min-h-11 items-center rounded-full border-2 border-foreground/30 px-4 font-semibold hover:border-accent">
                {other.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </InfoPage>
  );
}
