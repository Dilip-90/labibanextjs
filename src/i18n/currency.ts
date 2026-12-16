import type { Locale } from "./config";

/*
 * The shop prices in Saudi Riyal and nothing else, so there is no currency
 * choice to offer and no switcher in the header.
 *
 * Amounts are still *stored* in Bangladeshi Taka — that is what `items.price`,
 * `items.sale_price` and the order totals hold in the database, and what
 * `base_currency` records — and converted once, here, on the way to the
 * screen. Keeping the stored base where it is means no catalogue row has to be
 * re-priced and no past order changes its meaning.
 */

export const currencies = ["SAR"] as const;

export type CurrencyCode = (typeof currencies)[number];

/** The currency amounts are held in, in the database and in memory. */
export const baseCurrency = "BDT";

/** The one currency prices are shown in. */
export const displayCurrency: CurrencyCode = "SAR";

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
    name: {
      en: "Saudi Riyal",
      ar: "ريال سعودي",
      bn: "সৌদি রিয়াল",
      ur: "سعودی ریال",
      hi: "सऊदी रियाल",
    },
    symbol: { en: "SAR", ar: "ر.س", bn: "SAR", ur: "ر.س", hi: "SAR" },
  },
};

export function isCurrency(value: string | undefined): value is CurrencyCode {
  return !!value && (currencies as readonly string[]).includes(value);
}

/** Converts an amount held in the base currency into the display currency. */
export function convert(baseAmount: number, currency: CurrencyCode = displayCurrency): number {
  const info = currencyInfo[currency] ?? currencyInfo[displayCurrency];
  const converted = baseAmount * info.rate;
  return Math.round(converted / info.step) * info.step;
}

/**
 * The other way: a figure the visitor typed or dragged, in the currency on
 * screen, back into the base the catalogue is held in. The price filter works
 * in base amounts, so what it reads from a slider has to come back here before
 * it is compared with a product.
 */
export function toBase(displayAmount: number, currency: CurrencyCode = displayCurrency): number {
  const info = currencyInfo[currency] ?? currencyInfo[displayCurrency];
  return info.rate ? displayAmount / info.rate : displayAmount;
}

function groupDigits(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Formats an amount held in the base currency for display.
 * The symbol trails the number in right-to-left layouts.
 *
 * Orders placed before the shop settled on one currency carry whatever code
 * they were placed in, so an unknown code falls back to the display currency
 * rather than throwing.
 */
export function formatMoney(
  baseAmount: number,
  currency: CurrencyCode | string,
  locale: Locale,
): string {
  const info = currencyInfo[currency as CurrencyCode] ?? currencyInfo[displayCurrency];
  const amount = groupDigits(convert(baseAmount, info.code));
  return info.code === "SAR" && (locale === "ar" || locale === "ur")
    ? `${amount} ${info.symbol[locale]}`
    : `${info.symbol[locale]} ${amount}`;
}
