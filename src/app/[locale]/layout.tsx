import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Almarai,
  Amiri,
  Cormorant_Garamond,
  Hind,
  Hind_Siliguri,
  Inter,
  Jost,
  Noto_Nastaliq_Urdu,
  Noto_Naskh_Arabic,
  Noto_Serif_Bengali,
  Noto_Serif_Devanagari,
} from "next/font/google";
import "../globals.css";

import CatalogueProvider from "@/components/providers/CatalogueProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import OfferPopup from "@/components/layout/OfferPopup";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { AuthProvider } from "@/context/AuthProvider";
import { StoreProvider } from "@/context/StoreProvider";
import { getDictionary } from "@/i18n";
import { ensureCatalogue } from "@/lib/catalogue/server";
import { isLocale, locales, localeInfo, type Locale } from "@/i18n/config";
import { site } from "@/lib/site";

/* Latin */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

/* Arabic */
const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
  preload: false,
});
const almarai = Almarai({
  subsets: ["arabic"],
  weight: ["300", "400", "700"],
  variable: "--font-almarai",
  display: "swap",
  preload: false,
});

/* Bengali */
const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-noto-bengali",
  display: "swap",
  preload: false,
});
const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-hind",
  display: "swap",
  preload: false,
});

/* Urdu — Nastaliq for headings, Naskh for running text, which is what Urdu
   readers expect and what stays legible at body size. */
const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-nastaliq",
  display: "swap",
  preload: false,
});
const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-naskh",
  display: "swap",
  preload: false,
});

/* Hindi (Devanagari) */
const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-noto-devanagari",
  display: "swap",
  preload: false,
});
const hind = Hind({
  subsets: ["devanagari", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-hind-devanagari",
  display: "swap",
  preload: false,
});

const fontsFor: Record<Locale, { classes: string; vars: React.CSSProperties }> = {
  en: {
    classes: `${cormorant.variable} ${inter.variable} ${jost.variable}`,
    vars: {
      "--font-display": "var(--font-cormorant)",
      "--font-sans": "var(--font-inter)",
      "--font-label": "var(--font-jost)",
    } as React.CSSProperties,
  },
  ar: {
    classes: `${amiri.variable} ${almarai.variable}`,
    vars: {
      "--font-display": "var(--font-amiri)",
      "--font-sans": "var(--font-almarai)",
      "--font-label": "var(--font-almarai)",
    } as React.CSSProperties,
  },
  bn: {
    classes: `${notoSerifBengali.variable} ${hindSiliguri.variable}`,
    vars: {
      "--font-display": "var(--font-noto-bengali)",
      "--font-sans": "var(--font-hind)",
      "--font-label": "var(--font-hind)",
    } as React.CSSProperties,
  },
  ur: {
    classes: `${notoNastaliqUrdu.variable} ${notoNaskhArabic.variable}`,
    vars: {
      "--font-display": "var(--font-nastaliq)",
      "--font-sans": "var(--font-naskh)",
      "--font-label": "var(--font-naskh)",
    } as React.CSSProperties,
  },
  hi: {
    classes: `${notoSerifDevanagari.variable} ${hind.variable}`,
    vars: {
      "--font-display": "var(--font-noto-devanagari)",
      "--font-sans": "var(--font-hind-devanagari)",
      "--font-label": "var(--font-hind-devanagari)",
    } as React.CSSProperties,
  },
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

/*
 * Every page embeds the catalogue, so every page has to be able to pick up a
 * change made in the database without a fresh build. Next regenerates a
 * prerendered page in the background once it is this many seconds old. Keep it
 * in step with CATALOGUE_REVALIDATE; a route segment's value has to be a
 * literal, so it cannot read the environment variable itself.
 */
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.labibafashion.com",
    ),
    title: {
      default: t.meta.homeTitle,
      template: `%s · ${site.name}`,
    },
    description: t.meta.homeDescription,
    applicationName: site.name,
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(
        locales.map((l) => [localeInfo[l].htmlLang, `/${l}`]),
      ),
    },
    icons: { icon: "/images/logo.png", apple: "/images/logo.png" },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: t.meta.homeTitle,
      description: t.meta.homeDescription,
      locale: localeInfo[locale].htmlLang,
      images: [{ url: "/images/logo.png", width: 1000, height: 1000 }],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  /*
   * Read the catalogue before anything renders. Everything below — the header's
   * search, the footer's range links, every product card — reads it
   * synchronously, and the same payload is handed to the browser, so the first
   * client render matches this HTML exactly.
   */
  const catalogue = await ensureCatalogue();

  const info = localeInfo[locale];
  const t = getDictionary(locale);
  const fonts = fontsFor[locale];

  return (
    <html
      lang={info.htmlLang}
      dir={info.dir}
      data-scroll-behavior="smooth"
      className={fonts.classes}
      style={fonts.vars}
    >
      <body>
        <CatalogueProvider catalogue={catalogue}>
        <LocaleProvider locale={locale}>
          <AuthProvider>
            <StoreProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[100] focus:rounded-xs focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-ivory"
            >
              {t.nav.skipToContent}
            </a>
            <Header />
            <main id="main">{children}</main>
            <Footer />
            <CartDrawer />
            <WhatsAppButton />
            <OfferPopup />
          </StoreProvider>
          </AuthProvider>
        </LocaleProvider>
        </CatalogueProvider>
      </body>
    </html>
  );
}
