import type { Locale } from "@/i18n/config";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

const DATE_LOCALE: Record<Locale, string> = {
  en: "en-GB",
  ar: "ar-EG",
  bn: "bn-BD",
  ur: "ur-PK",
  hi: "hi-IN",
};

export function formatDate(iso: string, locale: Locale = "en") {
  return new Date(iso).toLocaleDateString(DATE_LOCALE[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

export function paginate<T>(items: T[], page: number, perPage: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / perPage));
  const safePage = Math.min(Math.max(1, page), pageCount);
  return {
    pageItems: items.slice((safePage - 1) * perPage, safePage * perPage),
    page: safePage,
    pageCount,
    total: items.length,
  };
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
