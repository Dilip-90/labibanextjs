"use client";

import { useI18n } from "@/i18n/LocaleProvider";
import type { SortKey } from "@/types";

export default function ProductSorting({
  value,
  onChange,
}: {
  value: SortKey;
  onChange: (next: SortKey) => void;
}) {
  const { t } = useI18n();

  /* Featured first, as the standing order, then the ways a shopper asks to be
     shown something else: what sells, what is rated well, what is new, and
     price from either end. */
  const options: { key: SortKey; label: string }[] = [
    { key: "featured", label: t.shop.sortFeatured },
    { key: "best-selling", label: t.shop.sortBestSelling },
    { key: "rating", label: t.shop.sortRating },
    { key: "discount", label: t.shop.sortDiscount },
    { key: "newest", label: t.shop.sortNewest },
    { key: "price-asc", label: t.shop.sortPriceAsc },
    { key: "price-desc", label: t.shop.sortPriceDesc },
  ];

  return (
    <label className="flex items-center gap-2">
      <span className="sr-only">{t.shop.sortBy}</span>
      {/* Given its own border, so it reads as something to open rather than as
          a line of text that happens to respond. The arrow is the browser's,
          which is also the one the phone knows to draw. */}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SortKey)}
        className="h-10 rounded-xs border border-ink-200 bg-white ps-3 pe-8 font-label text-[0.8125rem] text-ink-700 transition-colors duration-250 ease-premium hover:border-ink-300 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200/70"
      >
        {options.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
