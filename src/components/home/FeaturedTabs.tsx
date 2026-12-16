"use client";

import { useMemo, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import ProductCard from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaggerGroup, StaggerItem } from "@/components/ui/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";
import { getCategories } from "@/lib/services/products";
import type { Product } from "@/types";
import { pick } from "@/i18n/config";

const PER_TAB = 4;

/* The ranges, flattened into one strip of tabs. */
function buildTabs() {
  return getCategories().flatMap((category) =>
    category.subcategories.map((sub) => ({
      slug: sub.slug,
      name: sub.name,
      categorySlug: category.slug,
    })),
  );
}

/*
 * Featured styles, filtered by range.
 *
 * The products come from the page, so this holds no catalogue data of its
 * own, and each tab shows the real contents of that range — some hold fewer
 * than four styles, which is why the grid is a centred flex row rather than
 * a four-column grid that would leave empty cells.
 */
export default function FeaturedTabs({ products }: { products: Product[] }) {
  const { t, locale, path } = useI18n();
  const [active, setActive] = useState<string | null>(null);

  /* Only offer a tab that has something behind it. */
  const usable = useMemo(
    () =>
      buildTabs().filter((tab) =>
        products.some((p) => p.subcategorySlug === tab.slug),
      ),
    [products],
  );

  const shown = useMemo(() => {
    const matching = active
      ? products.filter((p) => p.subcategorySlug === active)
      : products;
    return matching.slice(0, PER_TAB);
  }, [products, active]);

  const viewAll = (() => {
    if (!active) return "/shop";
    const tab = usable.find((item) => item.slug === active);
    if (!tab) return "/shop";
    return `/shop?category=${tab.categorySlug}&subcategory=${tab.slug}`;
  })();

  if (products.length === 0) return null;

  return (
    <section className="container-lx py-section">
      <SectionHeading
        eyebrow={t.nav.shop}
        title={t.home.featuredTitle}
        text={t.home.featuredText}
      />

      {usable.length > 1 && (
        <div
          role="tablist"
          aria-label={t.home.featuredTabsText}
          /* The rule runs the width of the strip; the active tab draws its own
             heavier line and dot on top of it. */
          className="mt-9 flex flex-wrap justify-center gap-x-7 gap-y-1 border-b border-ink-100 sm:gap-x-10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={active === null}
            onClick={() => setActive(null)}
            className="tab tab-dot"
          >
            {t.nav.allProducts}
          </button>
          {usable.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              role="tab"
              aria-selected={active === tab.slug}
              onClick={() => setActive(tab.slug)}
              className="tab tab-dot"
            >
              {pick(tab.name, locale)}
            </button>
          ))}
        </div>
      )}

      {/* Items are sized to the same rhythm as a four-column grid, but the row
          is centred, so a range holding two styles still reads as deliberate. */}
      <StaggerGroup
        key={active ?? "all"}
        className="mt-10 flex flex-wrap justify-center gap-x-4 gap-y-9 sm:gap-x-6"
      >
        {shown.map((product, index) => (
          <StaggerItem
            key={product.id}
            index={index}
            /* Tailwind only inserts the spaces CSS `calc` needs around `+`, not
                 around `-`, so the minus is spaced with underscores here. */
            className="w-[calc(50%_-_0.5rem)] sm:w-[calc(50%_-_0.75rem)] lg:w-[calc(25%_-_1.125rem)]"
          >
            <ProductCard
              product={product}
              sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 50vw"
            />
          </StaggerItem>
        ))}
      </StaggerGroup>

      <div className="mt-12 flex justify-center">
        <ButtonLink href={path(viewAll)} variant="outline" size="md">
          {t.nav.viewAll}
        </ButtonLink>
      </div>
    </section>
  );
}
