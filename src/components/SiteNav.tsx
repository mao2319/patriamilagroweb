import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { CITIES } from "@/lib/cities";
import { PATHS, cityPaths } from "@/lib/routes";

// Enlaces del pie: las páginas del sitio y una por ciudad.
export default function SiteNav({ t }: { t: Dictionary }) {
  const link = "inline-flex min-h-9 items-center underline-offset-4 hover:underline";
  const pages = [
    { href: PATHS.home[t.locale], label: t.play.title },
    { href: PATHS.play[t.locale], label: t.home.play },
    { href: PATHS.cities[t.locale], label: t.pages.cities },
    { href: PATHS.about[t.locale], label: t.pages.about },
    { href: "/privacidad", label: t.pages.legalPrivacy },
    { href: "/terminos", label: t.pages.legalTerms },
  ];
  return (
    <nav aria-label={t.pages.nav} className="flex flex-col gap-2 text-sm">
      <ul className="flex flex-wrap gap-x-5 font-bold">
        {pages.map((page) => (
          <li key={page.href}>
            <Link href={page.href} prefetch={false} className={link}>
              {page.label}
            </Link>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-x-5 text-muted">
        {CITIES.map((city) => (
          <li key={city.id}>
            <Link href={cityPaths(city.slug)[t.locale]} prefetch={false} className={link}>
              {city.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
