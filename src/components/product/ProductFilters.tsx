"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search, SlidersHorizontal, Star, X } from "lucide-react";
import { useEffect } from "react";
import { ColorSwatch } from "@/components/product/Selectors";
import { useI18n } from "@/i18n/LocaleProvider";
import { getCategories, getColors, getSizes } from "@/lib/services/products";
import { convert, toBase } from "@/i18n/currency";
import type { ProductFilterState, Size } from "@/types";
import { EASE_PREMIUM, cn } from "@/lib/utils";
import { pick } from "@/i18n/config";

export type FilterPatch = Partial<ProductFilterState>;

type PanelProps = {
  filters: ProductFilterState;
  onChange: (patch: FilterPatch) => void;
  onClear: () => void;
  bounds: { min: number; max: number };
  facets: {
    sizes: Map<string, number>;
    colors: Map<string, number>;
    subcategories: Map<string, number>;
    ratings: Map<number, number>;
  };
  /** Called when the rail's search is submitted, to show the visitor the grid. */
  onSubmitSearch?: () => void;
  /** Set inside the drawer, which already carries a "Filters" header of its own. */
  hideHeading?: boolean;
  /** Set on category pages, where the category itself is not a filter. */
  lockedCategory?: string;
  lockedSubcategory?: string;
  /** Set on the offers page, where being reduced is the page, not a filter. */
  lockedOnSale?: boolean;
};

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-ink-100 py-5 first:pt-0 last:border-0">
      <h3 className="eyebrow mb-4">{title}</h3>
      {children}
    </section>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onToggle,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-[0.92rem] text-ink-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="h-4 w-4 shrink-0 rounded-xs border-ink-200 text-gold-500 focus:ring-gold-300"
      />
      <span className="flex-1">{label}</span>
      {typeof count === "number" && (
        <span className="font-label text-[0.8rem] tabular-nums text-ink-400">
          {count}
        </span>
      )}
    </label>
  );
}

/*
 * Search, at the head of the rail. The grid narrows as the visitor types, so
 * the button is not what applies the search; it dismisses a phone keyboard and
 * takes them to the results, which on a small screen are behind the drawer the
 * rail is sitting in.
 */
function PanelSearch({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (query: string) => void;
  onSubmit?: () => void;
}) {
  const { t } = useI18n();

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        (event.currentTarget.querySelector("input") as HTMLInputElement | null)?.blur();
        onSubmit?.();
      }}
      className="flex items-stretch gap-2 pb-5"
    >
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">{t.shop.searchProducts}</span>
        <Search
          className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          aria-hidden
        />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={t.shop.searchProducts}
          className="field h-12 ps-9"
        />
      </label>
      <button
        type="submit"
        aria-label={t.nav.search}
        className="grid w-12 shrink-0 place-items-center rounded-xs bg-gold-500 text-ink-900 transition-colors hover:bg-ink-900 hover:text-ivory"
      >
        <ArrowRight className="flip-rtl h-4 w-4" aria-hidden />
      </button>
    </form>
  );
}

/*
 * The price range. Two inputs over one track: the lower one can never pass the
 * upper, because each clamps itself against the other rather than swapping,
 * which would pull the handle out from under the pointer mid-drag.
 *
 * Figures are in the currency on screen. The catalogue is priced in the base
 * currency, so what comes off a handle goes back through `toBase` before it
 * reaches the filter.
 */
function PriceRange({
  bounds,
  minPrice,
  maxPrice,
  onChange,
}: {
  bounds: { min: number; max: number };
  minPrice: number;
  maxPrice: number;
  onChange: (patch: FilterPatch) => void;
}) {
  const { t } = useI18n();

  const low = convert(bounds.min);
  const high = convert(bounds.max);
  const from = convert(minPrice);
  const to = convert(maxPrice);
  const span = Math.max(1, high - low);
  const leftPct = ((from - low) / span) * 100;
  const rightPct = ((to - low) / span) * 100;

  const setFrom = (value: number) =>
    onChange({ minPrice: toBase(Math.max(low, Math.min(value, to))) });
  const setTo = (value: number) =>
    onChange({ maxPrice: toBase(Math.min(high, Math.max(value, from))) });

  return (
    <>
      <div className="range-dual" dir="ltr">
        <span className="range-dual-track" aria-hidden />
        <span
          className="range-dual-fill"
          style={{ left: `${leftPct}%`, width: `${Math.max(0, rightPct - leftPct)}%` }}
          aria-hidden
        />
        <input
          type="range"
          min={low}
          max={high}
          value={from}
          onChange={(event) => setFrom(Number(event.target.value))}
          aria-label={t.shop.minPrice}
        />
        <input
          type="range"
          min={low}
          max={high}
          value={to}
          onChange={(event) => setTo(Number(event.target.value))}
          aria-label={t.shop.maxPrice}
        />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <label className="flex-1">
          <span className="sr-only">{t.shop.minPrice}</span>
          <input
            type="number"
            inputMode="numeric"
            value={from}
            min={low}
            max={to}
            onChange={(event) => setFrom(Number(event.target.value) || 0)}
            className="field h-12"
            aria-label={t.shop.minPrice}
          />
        </label>
        <span aria-hidden className="text-ink-400">
          –
        </span>
        <label className="flex-1">
          <span className="sr-only">{t.shop.maxPrice}</span>
          <input
            type="number"
            inputMode="numeric"
            value={to}
            min={from}
            max={high}
            onChange={(event) => setTo(Number(event.target.value) || 0)}
            className="field h-12"
            aria-label={t.shop.maxPrice}
          />
        </label>
      </div>
    </>
  );
}

/*
 * One star row. Rows nothing falls into stay in place, greyed and unclickable,
 * so the box keeps its shape and the visitor can see at a glance that nothing
 * down there is rated that low.
 */
function RatingRow({
  stars,
  count,
  active,
  onToggle,
}: {
  stars: number;
  count: number;
  active: boolean;
  onToggle: () => void;
}) {
  const { t, f } = useI18n();
  const label = stars === 1 ? t.shop.starsOne : f(t.shop.stars, { count: stars });

  return (
    <button
      type="button"
      disabled={count === 0}
      aria-pressed={active}
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-3 rounded-xs px-2 py-1.5 text-start transition-colors",
        count === 0
          ? "cursor-not-allowed opacity-45"
          : active
            ? "bg-gold-50"
            : "hover:bg-gold-50",
      )}
    >
      <span className="flex items-center gap-[2px]" role="img" aria-label={label}>
        {[1, 2, 3, 4, 5].map((index) => (
          <Star
            key={index}
            className={cn(
              "h-3.5 w-3.5",
              index <= stars ? "fill-gold-400 text-gold-400" : "text-ink-200",
            )}
            aria-hidden
          />
        ))}
      </span>
      <span className="font-label text-[0.8rem] tabular-nums text-ink-400">
        ({count})
      </span>
    </button>
  );
}

export function ProductFilterPanel({
  filters,
  onChange,
  onClear,
  bounds,
  facets,
  lockedCategory,
  lockedSubcategory,
  lockedOnSale = false,
  onSubmitSearch,
  hideHeading = false,
}: PanelProps) {
  const { t, locale, money } = useI18n();
  const categories = getCategories();

  const toggleIn = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const visibleSubcategories = categories
    .filter((c) => !lockedCategory || c.slug === lockedCategory)
    .flatMap((c) => c.subcategories.map((s) => ({ ...s, category: c.slug })));

  const colourOptions = getColors().filter((c) => facets.colors.has(c.slug));
  const sizeOptions = getSizes().filter((size) => facets.sizes.has(size));

  return (
    <div>
      <PanelSearch
        value={filters.query}
        onChange={(query) => onChange({ query })}
        onSubmit={onSubmitSearch}
      />

      <div
        className={cn(
          "flex items-center gap-3 border-t border-ink-100 pb-4 pt-5",
          hideHeading ? "justify-end" : "justify-between",
        )}
      >
        {!hideHeading && (
          <h2 className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
            {t.shop.filters}
          </h2>
        )}
        <button
          type="button"
          onClick={onClear}
          className="font-label text-[0.8rem] uppercase tracking-wider2 text-gold-700 link-underline"
        >
          {t.shop.clearAll}
        </button>
      </div>

      {!lockedCategory && (
        <Group title={t.shop.category}>
          {categories.map((category) => (
            <CheckRow
              key={category.slug}
              label={pick(category.name, locale)}
              checked={filters.categories.includes(category.slug)}
              onToggle={() =>
                onChange({
                  categories: toggleIn(filters.categories, category.slug),
                })
              }
            />
          ))}
        </Group>
      )}

      {!lockedSubcategory && visibleSubcategories.length > 0 && (
        <Group title={t.shop.subcategory}>
          {visibleSubcategories.map((sub) => (
            <CheckRow
              key={`${sub.category}-${sub.slug}`}
              label={pick(sub.name, locale)}
              count={facets.subcategories.get(sub.slug)}
              checked={filters.subcategories.includes(sub.slug)}
              onToggle={() =>
                onChange({
                  subcategories: toggleIn(filters.subcategories, sub.slug),
                })
              }
            />
          ))}
        </Group>
      )}

      <Group title={t.shop.price}>
        <PriceRange
          bounds={bounds}
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onChange={onChange}
        />
        <p className="body-sm mt-2.5 text-[0.81rem]">
          {money(filters.minPrice)} – {money(filters.maxPrice)}
        </p>
      </Group>

      <Group title={t.shop.size}>
        <div className="flex flex-wrap gap-2">
          {sizeOptions.map((size) => {
            const active = filters.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() =>
                  onChange({ sizes: toggleIn(filters.sizes, size as Size) })
                }
                aria-pressed={active}
                className={cn(
                  "h-11 min-w-[2.75rem] rounded-xs border px-3 font-label text-[0.8125rem] font-semibold transition-colors sm:h-10",
                  active
                    ? "border-ink-900 bg-ink-900 text-ivory"
                    : "border-ink-100 bg-white text-ink-700 hover:border-gold-400",
                )}
              >
                {size}
                <span className="ms-1.5 font-normal tabular-nums text-ink-400">
                  {facets.sizes.get(size) ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title={t.shop.colour}>
        <div className="flex flex-wrap gap-2.5">
          {colourOptions.map((color) => (
            <ColorSwatch
              key={color.slug}
              color={color}
              size="sm"
              selected={filters.colors.includes(color.slug)}
              onSelect={() =>
                onChange({ colors: toggleIn(filters.colors, color.slug) })
              }
            />
          ))}
        </div>
      </Group>

      <Group title={t.shop.rating}>
        <div className="-mx-2">
          {[5, 4, 3, 2, 1].map((stars) => (
            <RatingRow
              key={stars}
              stars={stars}
              count={facets.ratings.get(stars) ?? 0}
              active={filters.rating === stars}
              onToggle={() =>
                onChange({ rating: filters.rating === stars ? 0 : stars })
              }
            />
          ))}
        </div>
      </Group>

      <Group title={t.shop.availability}>
        <CheckRow
          label={t.shop.inStockOnly}
          checked={filters.inStockOnly}
          onToggle={() => onChange({ inStockOnly: !filters.inStockOnly })}
        />
        {/* Left out where every piece on the page is already reduced: a row
            that can only be ticked, and changes nothing when it is, would be
            a filter in name only. */}
        {!lockedOnSale && (
          <CheckRow
            label={t.shop.onSaleOnly}
            checked={filters.onSaleOnly}
            onToggle={() => onChange({ onSaleOnly: !filters.onSaleOnly })}
          />
        )}
      </Group>
    </div>
  );
}

/* ---------- Active filter chips ---------- */

export function ActiveFilterChips({
  filters,
  onChange,
  onClear,
  bounds,
  lockedOnSale = false,
}: {
  filters: ProductFilterState;
  onChange: (patch: FilterPatch) => void;
  onClear: () => void;
  bounds: { min: number; max: number };
  /** Set on the offers page; see the panel above. */
  lockedOnSale?: boolean;
}) {
  const { t, f, locale, money } = useI18n();
  const categories = getCategories();

  const chips: { key: string; label: string; clear: () => void }[] = [];

  filters.categories.forEach((slug) => {
    const category = categories.find((c) => c.slug === slug);
    if (!category) return;
    chips.push({
      key: `cat-${slug}`,
      label: pick(category.name, locale),
      clear: () =>
        onChange({ categories: filters.categories.filter((c) => c !== slug) }),
    });
  });

  filters.subcategories.forEach((slug) => {
    const sub = categories
      .flatMap((c) => c.subcategories)
      .find((s) => s.slug === slug);
    if (!sub) return;
    chips.push({
      key: `sub-${slug}`,
      label: pick(sub.name, locale),
      clear: () =>
        onChange({
          subcategories: filters.subcategories.filter((s) => s !== slug),
        }),
    });
  });

  filters.sizes.forEach((size) => {
    chips.push({
      key: `size-${size}`,
      label: `${t.shop.size}: ${size}`,
      clear: () => onChange({ sizes: filters.sizes.filter((s) => s !== size) }),
    });
  });

  filters.colors.forEach((slug) => {
    const color = getColors().find((c) => c.slug === slug);
    if (!color) return;
    chips.push({
      key: `colour-${slug}`,
      label: pick(color.name, locale),
      clear: () => onChange({ colors: filters.colors.filter((c) => c !== slug) }),
    });
  });

  if (filters.rating) {
    chips.push({
      key: `rating-${filters.rating}`,
      label: `${t.shop.rating}: ${
        filters.rating === 1 ? t.shop.starsOne : f(t.shop.stars, { count: filters.rating })
      }`,
      clear: () => onChange({ rating: 0 }),
    });
  }

  if (filters.inStockOnly) {
    chips.push({
      key: "in-stock",
      label: t.shop.inStockOnly,
      clear: () => onChange({ inStockOnly: false }),
    });
  }

  /* No chip for being reduced where the page is nothing but reduced pieces:
     taking it off would quietly turn the offers page into the whole shop. */
  if (filters.onSaleOnly && !lockedOnSale) {
    chips.push({
      key: "on-sale",
      label: t.shop.onSaleOnly,
      clear: () => onChange({ onSaleOnly: false }),
    });
  }

  if (filters.minPrice > bounds.min || filters.maxPrice < bounds.max) {
    chips.push({
      key: "price",
      label: `${money(filters.minPrice)} – ${money(filters.maxPrice)}`,
      clear: () => onChange({ minPrice: bounds.min, maxPrice: bounds.max }),
    });
  }

  if (filters.query) {
    chips.push({
      key: "query",
      label: `“${filters.query}”`,
      clear: () => onChange({ query: "" }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="sr-only">{t.shop.activeFilters}</span>
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.clear}
          className="inline-flex h-11 items-center gap-1.5 rounded-xs border border-ink-100 bg-white px-3.5 text-[0.9rem] text-ink-700 transition-colors hover:border-berry-500 hover:text-berry-600 sm:h-9"
        >
          {chip.label}
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="ms-1 font-label text-[0.8rem] uppercase tracking-wider2 text-gold-700 link-underline"
      >
        {t.shop.clearAll}
      </button>
    </div>
  );
}

/* ---------- Mobile drawer ---------- */

export function FilterToggleButton({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  return (
    <button type="button" onClick={onClick} className="btn btn-outline btn-sm lg:hidden">
      <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
      {t.shop.filters}
    </button>
  );
}

export function FilterDrawer({
  open,
  onClose,
  ...panel
}: PanelProps & { open: boolean; onClose: () => void }) {
  const { t, dir } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const offScreen = dir === "rtl" ? "100%" : "-100%";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[82] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-ink-900/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.shop.filters}
            className="absolute inset-y-0 start-0 flex w-[min(88vw,22rem)] flex-col bg-ivory shadow-lift"
            initial={{ x: offScreen }}
            animate={{ x: 0 }}
            exit={{ x: offScreen }}
            transition={{ duration: 0.38, ease: EASE_PREMIUM }}
          >
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <span className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
                {t.shop.filters}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.nav.close}
                className="grid h-11 w-11 place-items-center rounded-xs text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700 sm:h-10 sm:w-10"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <ProductFilterPanel {...panel} hideHeading />
            </div>

            <div className="border-t border-ink-100 px-5 py-4">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-primary btn-md w-full"
              >
                {t.shop.hideFilters}
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
