import type { Locale } from "./config";
import type { Dictionary } from "./types";
import en from "./dictionaries/en";
import ar from "./dictionaries/ar";
import bn from "./dictionaries/bn";
import ur from "./dictionaries/ur";
import hi from "./dictionaries/hi";

const dictionaries: Record<Locale, Dictionary> = { en, ar, bn, ur, hi };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? en;
}

/** Replaces {placeholders} in a translated string. */
export function format(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export type { Dictionary };
export * from "./config";
export * from "./currency";
