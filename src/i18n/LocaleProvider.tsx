"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { dirOf, href as localeHref, type Locale } from "./config";
import {
  convert,
  defaultCurrencyFor,
  formatMoney,
  type CurrencyCode,
} from "./currency";
import {
  getCurrencyServerSnapshot,
  getCurrencySnapshot,
  setStoredCurrency,
  subscribeCurrency,
} from "./currencyStore";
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
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  /** Formats an amount held in the base currency for display. */
  money: (baseAmount: number) => string;
  /** Converts an amount held in the base currency into the active currency. */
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
  const stored = useSyncExternalStore(
    subscribeCurrency,
    getCurrencySnapshot,
    getCurrencyServerSnapshot,
  );

  const currency = stored ?? defaultCurrencyFor[locale];

  const setCurrency = useCallback((code: CurrencyCode) => {
    setStoredCurrency(code);
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: dirOf(locale),
      t: getDictionary(locale),
      f: format,
      path: (p = "/") => localeHref(locale, p),
      currency,
      setCurrency,
      money: (baseAmount: number) => formatMoney(baseAmount, currency, locale),
      toCurrency: (baseAmount: number) => convert(baseAmount, currency),
    }),
    [locale, currency, setCurrency],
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
