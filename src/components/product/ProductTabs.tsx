"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/LocaleProvider";
import { FREE_SHIPPING_THRESHOLD, deliveryMethods } from "@/lib/services/orders";
import { getCategoryBySlug, getSubcategory } from "@/lib/services/products";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";

type TabKey = "description" | "information" | "shipping";

export default function ProductTabs({ product }: { product: Product }) {
  const { t, f, locale, money } = useI18n();
  const [tab, setTab] = useState<TabKey>("description");

  const category = getCategoryBySlug(product.categorySlug);
  const subcategory = getSubcategory(
    product.categorySlug,
    product.subcategorySlug,
  );

  const tabs: { key: TabKey; label: string }[] = [
    { key: "description", label: t.product.description },
    { key: "information", label: t.product.information },
    { key: "shipping", label: t.product.shipping },
  ];

  const rows: { label: string; value: string }[] = [
    { label: t.product.sku, value: product.sku },
    { label: t.product.fabric, value: product.fabric[locale] },
    { label: t.product.fit, value: product.fit[locale] },
    { label: t.product.sizesAvailable, value: product.sizes.join(", ") },
    {
      label: t.product.coloursAvailable,
      value: product.colors.map((c) => c.name[locale]).join(", "),
    },
    ...(category
      ? [{ label: t.shop.category, value: category.name[locale] }]
      : []),
    ...(subcategory
      ? [{ label: t.shop.subcategory, value: subcategory.name[locale] }]
      : []),
    { label: t.product.care, value: product.care[locale] },
  ];

  return (
    <section className="mt-section-sm border-t border-ink-100 pt-10">
      <div
        role="tablist"
        aria-label={t.product.information}
        className="no-scrollbar flex gap-1 overflow-x-auto border-b border-ink-100"
      >
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            id={`tab-${item.key}`}
            aria-selected={tab === item.key}
            aria-controls={`panel-${item.key}`}
            onClick={() => setTab(item.key)}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-4 py-3 font-label text-[0.75rem] uppercase tracking-wider2 transition-colors",
              tab === item.key
                ? "border-gold-500 text-ink-900"
                : "border-transparent text-ink-400 hover:text-gold-600",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="pt-7">
        {tab === "description" && (
          <div
            role="tabpanel"
            id="panel-description"
            aria-labelledby="tab-description"
            className="max-w-3xl"
          >
            <p className="body-lg">{product.description[locale]}</p>
          </div>
        )}

        {tab === "information" && (
          <div
            role="tabpanel"
            id="panel-information"
            aria-labelledby="tab-information"
            className="max-w-3xl"
          >
            <dl className="divide-y divide-ink-100">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-1 py-3 sm:grid-cols-[14rem_1fr] sm:gap-4"
                >
                  <dt className="font-label text-[0.72rem] uppercase tracking-wider2 text-ink-500">
                    {row.label}
                  </dt>
                  <dd className="text-[0.9rem] text-ink-800">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {tab === "shipping" && (
          <div
            role="tabpanel"
            id="panel-shipping"
            aria-labelledby="tab-shipping"
            className="max-w-3xl space-y-4"
          >
            <p className="body-base">
              {f(t.product.shippingText, {
                threshold: money(FREE_SHIPPING_THRESHOLD),
              })}
            </p>
            <ul className="space-y-2">
              {deliveryMethods.map((method) => (
                <li
                  key={method.id}
                  className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-100 pb-2 text-[0.9rem]"
                >
                  <span className="text-ink-800">{method.name[locale]}</span>
                  <span className="text-ink-500">
                    {method.description[locale]} · {money(method.fee)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="body-base">{t.product.returnsText}</p>
          </div>
        )}
      </div>
    </section>
  );
}
