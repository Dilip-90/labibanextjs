"use client";

import {
  Crown,
  Flower2,
  Layers,
  Moon,
  Shirt,
  Sparkles,
  Sun,
  Tag,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaggerGroup, StaggerItem } from "@/components/ui/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";
import { getCategories, getProductsByCategory } from "@/lib/services/products";
import { pick } from "@/i18n/config";

/*
 * One mark per range. This is presentation, not catalogue data, which is why
 * it lives with the component rather than in src/data — and why an unmapped
 * slug falls back to a neutral tag instead of breaking the row.
 */
const MARKS: Record<string, LucideIcon> = {
  "kolos-maxi": Flower2,
  "abaya-modest": Layers,
  "nightwear-lounge": Moon,
  "kurti-tunic": Sparkles,
  panjabi: Crown,
  shirts: Shirt,
  loungewear: Sun,
};

/* One tile per range, each carrying how many styles are actually in it. */
function buildTiles() {
  return getCategories().flatMap((category) =>
    category.subcategories.map((sub) => ({
      key: `${category.slug}/${sub.slug}`,
      href: `/category/${category.slug}/${sub.slug}`,
      name: sub.name,
      count: getProductsByCategory(category.slug, sub.slug).length,
      Mark: MARKS[sub.slug] ?? Tag,
    })),
  );
}

export default function TopCategories() {
  const { t, locale, path, f } = useI18n();
  const tiles = buildTiles();

  return (
    <section className="bg-gold-50/60 py-section">
      <div className="container-lx">
        <SectionHeading
          title={t.home.topCategoriesTitle}
          text={t.home.topCategoriesText}
        />

        <StaggerGroup className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {tiles.map((tile, index) => (
            <StaggerItem key={tile.key} index={index}>
              <Link
                href={path(tile.href)}
                className="card card-hover group flex h-full flex-col items-center gap-3 px-3 py-7 text-center"
              >
                <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-50 text-gold-700 transition-colors duration-400 ease-premium group-hover:bg-gold-100">
                  <tile.Mark className="h-7 w-7" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="font-display text-[1.05rem] font-medium leading-snug text-ink-900">
                  {pick(tile.name, locale)}
                </span>
                <span className="font-label text-[0.8rem] text-ink-600">
                  {tile.count === 1
                    ? t.shop.resultsOne
                    : f(t.shop.resultsMany, { count: tile.count })}
                </span>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
