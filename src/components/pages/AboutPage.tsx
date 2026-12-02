import InfoPage, { Facts, PlayButton, Section } from "@/components/InfoPage";
import JsonLd from "@/components/JsonLd";
import { CONTACT } from "@/config/contact";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
import { FAQ } from "@/lib/faq";
import { pageMetadata } from "@/lib/pageMetadata";
import { PATHS } from "@/lib/routes";
import { breadcrumbs, faqData } from "@/lib/site";

export function aboutMetadata(locale: Locale) {
  const { aboutTitle: title, aboutDescription: description } = getDictionary(locale).pages;
  return pageMetadata({ locale, paths: PATHS.about, title, description, absoluteTitle: true });
}

// Qué es el juego: preguntas frecuentes y ficha para prensa. Respuestas cortas y
// completas, para que buscadores y asistentes de IA puedan citarlas.
export default function AboutPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const faq = FAQ[locale];
  return (
    <InfoPage t={t} paths={PATHS.about} title={t.pages.aboutTitle} lead={faq[0].answer}>
      <JsonLd data={breadcrumbs(locale, [{ name: t.pages.about, paths: PATHS.about }])} />
      <JsonLd data={faqData(faq)} />
      <PlayButton t={t} />
      <Section title={t.pages.faq}>
        {faq.map((item) => (
          <div key={item.question} className="max-w-3xl">
            <h3 className="text-lg font-bold">{item.question}</h3>
            <p className="leading-relaxed text-muted">{item.answer}</p>
          </div>
        ))}
      </Section>
      <Section title={t.pages.press}>
        <Facts
          items={[
            [t.pages.factGenre, t.pages.genre],
            [t.pages.factPlatform, t.pages.platform],
            [t.pages.factPrice, t.pages.price],
            [t.pages.factPlayers, t.pages.players],
            [t.pages.factLanguages, t.pages.languages],
            [t.pages.factStudio, CONTACT.company],
            [t.footer.creatorLabel, CONTACT.creator],
            [t.pages.factEngine, "Unity (WebGL)"],
            [
              t.pages.pressContact,
              <a key="mail" href={`mailto:${CONTACT.email}`} className="underline underline-offset-4">
                {CONTACT.email}
              </a>,
            ],
          ]}
        />
      </Section>
    </InfoPage>
  );
}
