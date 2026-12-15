export const locales = ["en", "ar", "bn", "ur", "hi"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export type LocaleInfo = {
  code: Locale;
  label: string;
  nativeLabel: string;
  shortLabel: string;
  dir: "ltr" | "rtl";
  htmlLang: string;
};

export const localeInfo: Record<Locale, LocaleInfo> = {
  en: {
    code: "en",
    label: "English",
    nativeLabel: "English",
    shortLabel: "EN",
    dir: "ltr",
    htmlLang: "en",
  },
  ar: {
    code: "ar",
    label: "Arabic",
    nativeLabel: "العربية",
    shortLabel: "AR",
    dir: "rtl",
    htmlLang: "ar",
  },
  bn: {
    code: "bn",
    label: "Bangla",
    nativeLabel: "বাংলা",
    shortLabel: "BN",
    dir: "ltr",
    htmlLang: "bn",
  },
  ur: {
    code: "ur",
    label: "Urdu",
    nativeLabel: "اردو",
    shortLabel: "UR",
    dir: "rtl",
    htmlLang: "ur",
  },
  hi: {
    code: "hi",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    shortLabel: "HI",
    dir: "ltr",
    htmlLang: "hi",
  },
};

export const localeList: LocaleInfo[] = locales.map((code) => localeInfo[code]);

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export function resolveLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : defaultLocale;
}

export function dirOf(locale: Locale): "ltr" | "rtl" {
  return localeInfo[locale].dir;
}

/** Builds an in-app path for a locale: href("ar", "/shop") -> "/ar/shop" */
export function href(locale: Locale, path = "/"): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

/** Swaps the locale segment of a pathname, keeping the rest intact. */
export function switchLocalePath(pathname: string, next: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length && isLocale(segments[0])) {
    segments[0] = next;
    return `/${segments.join("/")}`;
  }
  return href(next, pathname);
}

/**
 * Localised value shape used across the catalogue data.
 *
 * English is the only language required. Catalogue copy is the shop's own
 * content, filled in per language from the admin side, so a row that has not
 * been translated yet reads in English rather than coming out blank. `pick`
 * does that fallback, which is why the extra languages are optional here.
 */
export type Localized = { en: string } & Partial<Record<Locale, string>>;

export function pick(value: Localized | string, locale: Locale): string {
  if (typeof value === "string") return value;
  const chosen = value[locale];
  return chosen && chosen.trim() ? chosen : value.en;
}
