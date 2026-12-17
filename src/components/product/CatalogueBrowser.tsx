"use client";

import { PackageOpen, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState, Pagination } from "@/components/ui/Primitives";
import ProductGrid from "@/components/product/ProductGrid";
import ProductList from "@/components/product/ProductList";
import ProductSorting from "@/components/product/ProductSorting";
import ProductViewSwitch from "@/components/product/ProductViewSwitch";
import TopRatedProducts from "@/components/product/TopRatedProducts";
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
import type { Product, ProductFilterState, ProductView, SortKey } from "@/types";
import { paginate } from "@/lib/utils";

/** The grid's own anchor, for the rail's search button to scroll to. */
const RESULTS_ID = "shop-results";

export default function CatalogueBrowser({
  products,
  lockedCategory,
  lockedSubcategory,
  initial,
  mode = "pagination",
  defaultView = "grid",
  lockedOnSale = false,
}: {
  products: Product[];
  lockedCategory?: string;
  lockedSubcategory?: string;
  initial?: Partial<ProductFilterState>;
  mode?: "pagination" | "load-more";
  /** Which layout the results open in. The visitor can still switch. */
  defaultView?: ProductView;
  /**
   * True where every product on the page is already reduced, as on the offers
   * page. The rail then drops its "on sale only" row, which could only ever
   * be on, and clearing the filters leaves it on rather than widening the
   * page to the whole catalogue.
   */
  lockedOnSale?: boolean;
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
  /*
   * Grid or list. Plain state, started from the same value on the server and
   * in the browser: read from storage here instead and the first paint would
   * disagree with the markup the server sent.
   */
  const [view, setView] = useState<ProductView>(defaultView);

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

  /*
   * Submitting the rail's search takes the visitor to the grid. On a phone the
   * rail is a drawer sitting over the results, so it has to close first or the
   * scroll lands behind it.
   */
  const goToResults = () => {
    setDrawerOpen(false);
    const results = document.getElementById(RESULTS_ID);
    if (!results) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    results.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const panelProps = {
    filters,
    onChange: patch,
    onClear: clear,
    bounds,
    facets,
    lockedCategory,
    lockedSubcategory,
    lockedOnSale,
    onSubmitSearch: goToResults,
  };

  /*
   * Which of the results are on screen, not merely how many there are. With
   * four pages of a catalogue behind it, "showing 1-9 of 28" answers the
   * question "where am I" that a bare total leaves open.
   */
  const first = mode === "load-more" ? 1 : (paged.page - 1) * PRODUCTS_PER_PAGE + 1;
  const countLabel = (() => {
    /* Nothing matched: a range would be a sentence about no products. */
    if (results.length === 0) return f(t.shop.resultsMany, { count: 0 });
    if (results.length === 1) return t.shop.showingOne;
    const last = first + visible.length - 1;
    /* A last page holding a single piece was reading "28-28 of 28", a range
       with one end. One number says it. */
    if (first === last) return f(t.shop.showingSingle, { from: first, total: results.length });
    return f(t.shop.showing, { from: first, to: last, total: results.length });
  })();

  return (
    <div className="container-lx py-section-sm">
      <div className="flex gap-10">
        {/* Desktop filter rail. It stands at its full height and travels with
            the page. Pinned inside a capped box it carried its own scrollbar —
            and a second one across the foot, since a box that scrolls on one
            axis scrolls on both — while the cap hid the lower filters behind a
            bar of their own. The rail is taller than any viewport now that the
            rating rows and the top-rated list are in it, so it is read by
            scrolling the page, like the grid beside it. */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <ProductFilterPanel {...panelProps} />
          <TopRatedProducts />
        </aside>

        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-100 pb-4">
            <div className="flex items-center gap-3">
              <FilterToggleButton onClick={() => setDrawerOpen(true)} />
              {/* Set as a sentence, not as the small caps the bare total wore.
                  A whole line of uppercase reads slower than it saves. */}
              <p className="font-label text-[0.8125rem] text-ink-500">
                {countLabel}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ProductSorting
                value={filters.sort}
                onChange={(sort: SortKey) => patch({ sort })}
              />
              {/* Changing the layout is not changing the results, so it
                  leaves the page and the filters where they are. */}
              <ProductViewSwitch value={view} onChange={setView} />
            </div>
          </div>

          {/* Search field. The rail carries one too, which is the one wide
              screens see; this is its counterpart where the rail is a drawer. */}
          <div className="mt-5 lg:hidden">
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

          <div id={RESULTS_ID} className="scroll-mt-[150px] lg:scroll-mt-[190px]" />

          <div className="mt-5">
            <ActiveFilterChips
              filters={filters}
              onChange={patch}
              onClear={clear}
              bounds={bounds}
              lockedOnSale={lockedOnSale}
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
              {view === "list" ? (
                <ProductList
                  products={visible}
                  priorityCount={3}
                  className="mt-8"
                />
              ) : (
                <ProductGrid
                  products={visible}
                  columns={3}
                  priorityCount={3}
                  className="mt-8"
                />
              )}

              {mode === "load-more" ? (
                shown < results.length && (
                  <div className="mt-12 flex justify-center">
                    <Button
                      variant="outline"
                      onClick={() => setShown((value) => value + PRODUCTS_PER_PAGE)}
                    >
                      {t.shop.loadMore}
                    </Button>
                  </div>
                )
              ) : (
                /* The count that used to sit here now leads the toolbar, where
                   it is read before the grid rather than after it. Repeating it
                   above the page numbers would say the same thing twice. */
                <Pagination
                  page={paged.page}
                  pageCount={paged.pageCount}
                  onChange={(next) => {
                    setPage(next);
                    /* To the head of the grid, not the top of the document.
                       Scrolling to 0 put the visitor back above the hero,
                       having to travel down again to the products they just
                       asked for. */
                    goToResults();
                  }}
                  className="mt-10"
                />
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
