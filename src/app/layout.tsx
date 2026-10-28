import type { Metadata, Viewport } from "next";
import { Geist, Lilita_One } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { DEFAULT_LOCALE, getDictionary } from "@/i18n/dictionaries";
import { CONTACT } from "@/config/contact";
import { KEYWORDS, SHARE_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Letra de juego para títulos y botones grandes.
const display = Lilita_One({
  variable: "--font-display-face",
  weight: "400",
  subsets: ["latin"],
});

const t = getDictionary(DEFAULT_LOCALE);

// SEO: título y descripción, dirección canónica, imagen para compartir (redes y
// chats), indexación para Google y Bing, y verificación de Search Console y Bing
// Webmaster (sus códigos van en variables de entorno).
const verification: Metadata["verification"] = {
  google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
  other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: t.meta.title, template: `%s · ${SITE_NAME}` },
  description: t.meta.description,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  authors: [{ name: CONTACT.creator }],
  creator: CONTACT.company,
  publisher: CONTACT.company,
  category: "games",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    alternateLocale: ["en_US"],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: t.meta.title,
    description: t.meta.description,
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: [SHARE_IMAGE.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  verification,
};

export const viewport: Viewport = {
  themeColor: "#0b1f3a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={DEFAULT_LOCALE} className={`${geistSans.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        {/* Visitas y páginas vistas (panel Analytics de Vercel). */}
        <Analytics />
      </body>
    </html>
  );
}
