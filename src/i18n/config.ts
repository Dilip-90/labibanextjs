export const locales = ["en", "ar", "bn"] as const;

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

/** Localised value shape used across the catalogue data. */
export type Localized = Record<Locale, string>;

export function pick(value: Localized | string, locale: Locale): string {
  return typeof value === "string" ? value : value[locale] || value[defaultLocale];
}
