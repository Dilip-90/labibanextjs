"use client";

import { PackageOpen, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState, Pagination } from "@/components/ui/Primitives";
import ProductGrid from "@/components/product/ProductGrid";
import ProductSorting from "@/components/product/ProductSorting";
import {
  ActiveFilterChips,
  FilterDrawer,
  FilterToggleButton,
  ProductFilterPanel,
  type FilterPatch,
} from "@/components/product/ProductFilters";
import { useI18n } from "@/i18n/LocaleProvider";
import {
  buildFacets,
  defaultFilterState,
  filterProducts,
  priceBounds,
} from "@/lib/services/products";
import { PRODUCTS_PER_PAGE } from "@/lib/site";
import type { Product, ProductFilterState, SortKey } from "@/types";
import { paginate } from "@/lib/utils";

export default function CatalogueBrowser({
  products,
  lockedCategory,
  lockedSubcategory,
  initial,
  mode = "pagination",
}: {
  products: Product[];
  lockedCategory?: string;
  lockedSubcategory?: string;
  initial?: Partial<ProductFilterState>;
  mode?: "pagination" | "load-more";
}) {
  const { t, f } = useI18n();
  const bounds = useMemo(() => priceBounds(), []);

  const [filters, setFilters] = useState<ProductFilterState>({
    ...defaultFilterState(),
    ...initial,
  });
  const [page, setPage] = useState(1);
  const [shown, setShown] = useState(PRODUCTS_PER_PAGE);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const facets = useMemo(() => buildFacets(products), [products]);
  const results = useMemo(
    () => filterProducts(products, filters),
    [products, filters],
  );

  const patch = (next: FilterPatch) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setPage(1);
    setShown(PRODUCTS_PER_PAGE);
  };

  const clear = () => {
    setFilters({ ...defaultFilterState(), ...initial, query: "", sort: filters.sort });
    setPage(1);
    setShown(PRODUCTS_PER_PAGE);
  };

  const paged = paginate(results, page, PRODUCTS_PER_PAGE);
  const visible =
    mode === "load-more" ? results.slice(0, shown) : paged.pageItems;

  const panelProps = {
    filters,
    onChange: patch,
    onClear: clear,
    bounds,
    facets,
    lockedCategory,
    lockedSubcategory,
  };

  const countLabel =
    results.length === 1
      ? t.shop.resultsOne
      : f(t.shop.resultsMany, { count: results.length });

  return (
    <div className="container-lx py-section-sm">
      <div className="flex gap-10">
        {/* Desktop filter rail */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-28">
            <ProductFilterPanel {...panelProps} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-100 pb-4">
            <div className="flex items-center gap-3">
              <FilterToggleButton onClick={() => setDrawerOpen(true)} />
              <p className="font-label text-[0.8125rem] uppercase tracking-wider2 text-ink-500">
                {countLabel}
              </p>
            </div>
            <ProductSorting
              value={filters.sort}
              onChange={(sort: SortKey) => patch({ sort })}
            />
          </div>

          {/* Search field */}
          <div className="mt-5">
            <label className="relative block max-w-sm">
              <span className="sr-only">{t.nav.search}</span>
              <Search
                className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
                aria-hidden
              />
              <input
                type="search"
                value={filters.query}
                onChange={(event) => patch({ query: event.target.value })}
                placeholder={t.nav.searchPlaceholder}
                className="field h-11 ps-10"
              />
            </label>
          </div>

          <div className="mt-5">
            <ActiveFilterChips
              filters={filters}
              onChange={patch}
              onClear={clear}
              bounds={bounds}
            />
          </div>

          {/* Results */}
          {results.length === 0 ? (
            <EmptyState
              icon={<PackageOpen className="h-6 w-6" aria-hidden />}
              title={t.shop.noResults}
              text={t.shop.noResultsText}
              action={
                <Button variant="outline" onClick={clear}>
                  {t.shop.clearAll}
                </Button>
              }
            />
          ) : (
            <>
              <ProductGrid
                products={visible}
                columns={3}
                priorityCount={3}
                className="mt-8"
              />

              {mode === "load-more" ? (
                shown < results.length && (
                  <div className="mt-12 flex flex-col items-center gap-3">
                    <p className="font-label text-[0.81rem] text-ink-500">
                      {f(t.shop.showing, {
                        from: 1,
                        to: visible.length,
                        total: results.length,
                      })}
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => setShown((value) => value + PRODUCTS_PER_PAGE)}
                    >
                      {t.shop.loadMore}
                    </Button>
                  </div>
                )
              ) : (
                <>
                  <p className="mt-10 text-center font-label text-[0.81rem] text-ink-500">
                    {f(t.shop.showing, {
                      from: (paged.page - 1) * PRODUCTS_PER_PAGE + 1,
                      to: (paged.page - 1) * PRODUCTS_PER_PAGE + visible.length,
                      total: results.length,
                    })}
                  </p>
                  <Pagination
                    page={paged.page}
                    pageCount={paged.pageCount}
                    onChange={(next) => {
                      setPage(next);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="mt-5"
                  />
                </>
              )}
            </>
          )}
        </div>
      </div>

      <FilterDrawer
        {...panelProps}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
