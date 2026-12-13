"use client";

import { ArrowUpDown } from "lucide-react";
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

  const options: { key: SortKey; label: string }[] = [
    { key: "featured", label: t.shop.sortFeatured },
    { key: "newest", label: t.shop.sortNewest },
    { key: "price-asc", label: t.shop.sortPriceAsc },
    { key: "price-desc", label: t.shop.sortPriceDesc },
    { key: "best-selling", label: t.shop.sortBestSelling },
  ];

  return (
    <label className="flex items-center gap-2">
      <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-ink-500" aria-hidden />
      <span className="sr-only">{t.shop.sortBy}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SortKey)}
        className="border-0 bg-transparent py-1 pe-6 font-label text-[0.8125rem] text-ink-700 focus:outline-none focus:ring-0"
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
