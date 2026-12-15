"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { dirOf, href as localeHref, type Locale } from "./config";
import {
  convert,
  displayCurrency,
  formatMoney,
  type CurrencyCode,
} from "./currency";
import { getDictionary, format } from "./index";
import type { Dictionary } from "./types";

type LocaleContextValue = {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: Dictionary;
  /** Fills {placeholders} in a translated string. */
  f: (template: string, values: Record<string, string | number>) => string;
  /** Prefixes an in-app path with the active locale. */
  path: (path?: string) => string;
  /*
   * The shop prices in one currency, so there is nothing to choose and nothing
   * to store. This stays on the context because every price on the site reads
   * it, and because a second currency would land here again.
   */
  currency: CurrencyCode;
  /** Formats an amount held in the base currency for display. */
  money: (baseAmount: number) => string;
  /** Converts an amount held in the base currency into the display currency. */
  toCurrency: (baseAmount: number) => number;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: dirOf(locale),
      t: getDictionary(locale),
      f: format,
      path: (p = "/") => localeHref(locale, p),
      currency: displayCurrency,
      money: (baseAmount: number) => formatMoney(baseAmount, displayCurrency, locale),
      toCurrency: (baseAmount: number) => convert(baseAmount, displayCurrency),
    }),
    [locale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useI18n(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useI18n must be used inside LocaleProvider");
  }
  return ctx;
}
