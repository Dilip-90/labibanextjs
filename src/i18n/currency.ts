import type { Locale } from "./config";

export const currencies = ["SAR", "AED", "BDT"] as const;

export type CurrencyCode = (typeof currencies)[number];

export const baseCurrency: CurrencyCode = "BDT";

export type CurrencyInfo = {
  code: CurrencyCode;
  /** Units of this currency per 1 unit of the base currency. */
  rate: number;
  /** Rounding step applied after conversion, in display units. */
  step: number;
  name: Record<Locale, string>;
  symbol: Record<Locale, string>;
};

export const currencyInfo: Record<CurrencyCode, CurrencyInfo> = {
  SAR: {
    code: "SAR",
    rate: 0.0308,
    step: 1,
    name: { en: "Saudi Riyal", ar: "ريال سعودي", bn: "সৌদি রিয়াল" },
    symbol: { en: "SAR", ar: "ر.س", bn: "SAR" },
  },
  AED: {
    code: "AED",
    rate: 0.03,
    step: 1,
    name: { en: "UAE Dirham", ar: "درهم إماراتي", bn: "দিরহাম" },
    symbol: { en: "AED", ar: "د.إ", bn: "AED" },
  },
  BDT: {
    code: "BDT",
    rate: 1,
    step: 1,
    name: { en: "Bangladeshi Taka", ar: "تاكا بنغلاديشي", bn: "টাকা" },
    symbol: { en: "BDT", ar: "ت.ب", bn: "৳" },
  },
};

export const currencyList: CurrencyInfo[] = currencies.map((c) => currencyInfo[c]);

export function isCurrency(value: string | undefined): value is CurrencyCode {
  return !!value && (currencies as readonly string[]).includes(value);
}

export const defaultCurrencyFor: Record<Locale, CurrencyCode> = {
  en: "SAR",
  ar: "SAR",
  bn: "BDT",
};

/** Converts an amount held in the base currency into the target currency. */
export function convert(baseAmount: number, currency: CurrencyCode): number {
  const info = currencyInfo[currency];
  const converted = baseAmount * info.rate;
  return Math.round(converted / info.step) * info.step;
}

function groupDigits(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Formats an amount held in the base currency for display.
 * The symbol trails the number in right-to-left layouts.
 */
export function formatMoney(
  baseAmount: number,
  currency: CurrencyCode,
  locale: Locale,
): string {
  const symbol = currencyInfo[currency].symbol[locale];
  const amount = groupDigits(convert(baseAmount, currency));
  return locale === "ar" ? `${amount} ${symbol}` : `${symbol} ${amount}`;
}
