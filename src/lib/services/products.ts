import { locales } from "@/i18n/config";
import type { Localized } from "@/i18n/config";
import { getCatalogue } from "@/lib/catalogue/store";
import type {
  Category,
  Product,
  ProductColor,
  ProductFilterState,
  Size,
  SortKey,
  SubCategory,
} from "@/types";

/*
 * Every catalogue read the UI performs goes through this module. The bodies
 * read whichever catalogue is active — the one the API served for this render —
 * so the signatures here are the whole contract the rest of the app depends on.
 */

const catalogue = () => getCatalogue();

export function getProducts(): Product[] {
  return catalogue().products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return getProducts().find((p) => p.id === id);
}

export function getProductsByIds(ids: string[]): Product[] {
  const products = getProducts();

  return ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));
}

export function getCategories(): Category[] {
  return catalogue().categories;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getSubcategory(
  categorySlug: string,
  subSlug: string,
): SubCategory | undefined {
  return getCategoryBySlug(categorySlug)?.subcategories.find(
    (s) => s.slug === subSlug,
  );
}

export function getProductsByCategory(
  categorySlug: string,
  subcategorySlug?: string,
): Product[] {
  return getProducts().filter(
    (p) =>
      p.categorySlug === categorySlug &&
      (!subcategorySlug || p.subcategorySlug === subcategorySlug),
  );
}

/** Every colour the catalogue offers, in the order the filter shows them. */
export function getColors(): ProductColor[] {
  return catalogue().colors;
}

/** Every size the catalogue offers, smallest first. */
export function getSizes(): Size[] {
  return catalogue().sizes;
}

export function priceBounds(): { min: number; max: number } {
  return catalogue().priceBounds;
}

/* ---------- Search ---------- */

/* Every language the value actually carries. A language the shop has not
   translated yet is simply absent, and contributes nothing to the index. */
const allValues = (value: Localized) =>
  locales
    .map((l) => value[l])
    .filter((text): text is string => !!text)
    .join(" ");

/**
 * Every searchable string for a product, in every language it is written in.
 * Built once per catalogue and kept against that catalogue, so swapping the
 * data rebuilds it and nothing is searched against a stale index.
 */
const indexes = new WeakMap<Product[], Map<string, string>>();

function searchIndex(): Map<string, string> {
  const products = getProducts();
  const existing = indexes.get(products);

  if (existing) return existing;

  const index = new Map<string, string>(
    products.map((p) => [
      p.id,
      [
        allValues(p.name),
        allValues(p.shortDescription),
        allValues(p.fabric),
        allValues(p.fit),
        p.sku,
        p.slug,
        p.categorySlug,
        p.subcategorySlug,
        ...p.colors.map((c) => allValues(c.name)),
        ...p.colors.map((c) => c.slug),
      ]
        .join(" ")
        .toLowerCase(),
    ]),
  );

  indexes.set(products, index);

  return index;
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const index = searchIndex();

  return getProducts().filter((p) => (index.get(p.id) ?? "").includes(q));
}

/* ---------- Curated lists ---------- */

export function getFeaturedProducts(limit = 8): Product[] {
  return getProducts()
    .filter((p) => p.isFeatured)
    .slice(0, limit);
}

/** Flagged new arrivals first, then the newest remaining styles. */
export function getNewArrivals(limit = 8): Product[] {
  const products = getProducts();
  const byDate = (a: Product, b: Product) =>
    Date.parse(b.createdAt) - Date.parse(a.createdAt);
  const flagged = products.filter((p) => p.isNewArrival).sort(byDate);
  const rest = products.filter((p) => !p.isNewArrival).sort(byDate);
  return [...flagged, ...rest].slice(0, limit);
}

export function getBestSellers(limit = 8): Product[] {
  return getProducts()
    .filter((p) => p.isBestSeller)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, limit);
}

/**
 * The whole catalogue with the flagged styles first. Sections that let the
 * visitor narrow by range need every product available, but should still lead
 * with what the shop is promoting.
 */
export function getFeaturedFirst(): Product[] {
  const products = getProducts();
  const featured = products.filter((p) => p.isFeatured);
  const ids = new Set(featured.map((p) => p.id));
  return [...featured, ...products.filter((p) => !ids.has(p.id))];
}

/**
 * The reduced pieces, deepest reduction first. Called without a limit it
 * returns every one of them, which is what the offers page browses; the home
 * page and the popup ask for the handful they have room for.
 */
export function getOnSaleProducts(limit?: number): Product[] {
  const out = getProducts()
    .filter((p) => p.salePrice)
    .sort((a, b) => (discountPercent(b) ?? 0) - (discountPercent(a) ?? 0));

  return limit === undefined ? out : out.slice(0, limit);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const products = getProducts();
  const sameSub = products.filter(
    (p) => p.id !== product.id && p.subcategorySlug === product.subcategorySlug,
  );
  const sameCat = products.filter(
    (p) =>
      p.id !== product.id &&
      p.categorySlug === product.categorySlug &&
      p.subcategorySlug !== product.subcategorySlug,
  );
  return [...sameSub, ...sameCat].slice(0, limit);
}

/* ---------- Pricing and stock ---------- */

/** The price actually charged, in the base currency. */
export const effectivePrice = (p: Product) => p.salePrice ?? p.price;

export const discountPercent = (p: Product) =>
  p.salePrice && p.salePrice < p.price
    ? Math.round(((p.price - p.salePrice) / p.price) * 100)
    : null;

export const totalStock = (p: Product) =>
  p.variants.reduce((sum, v) => sum + v.stock, 0);

export const isInStock = (p: Product) => totalStock(p) > 0;

export function getVariant(p: Product, size: string, colorSlug: string) {
  return p.variants.find((v) => v.size === size && v.colorSlug === colorSlug);
}

export function variantStock(p: Product, size: string, colorSlug: string) {
  return getVariant(p, size, colorSlug)?.stock ?? 0;
}

/** Sizes with stock, optionally narrowed to one colour. */
export function availableSizes(p: Product, colorSlug?: string) {
  return p.sizes.filter((size) =>
    p.variants.some(
      (v) =>
        v.size === size && v.stock > 0 && (!colorSlug || v.colorSlug === colorSlug),
    ),
  );
}

/** Colours with stock, optionally narrowed to one size. */
export function availableColors(p: Product, size?: string) {
  return p.colors.filter((color) =>
    p.variants.some(
      (v) => v.colorSlug === color.slug && v.stock > 0 && (!size || v.size === size),
    ),
  );
}

/* ---------- Filtering and sorting ---------- */

export const defaultFilterState = (): ProductFilterState => {
  const { min, max } = priceBounds();
  return {
    query: "",
    categories: [],
    subcategories: [],
    sizes: [],
    colors: [],
    minPrice: min,
    maxPrice: max,
    rating: 0,
    inStockOnly: false,
    onSaleOnly: false,
    sort: "featured",
  };
};

export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const out = [...list];
  switch (sort) {
    case "newest":
      return out.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    case "price-asc":
      return out.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    case "price-desc":
      return out.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    case "best-selling":
      return out.sort((a, b) => b.reviewCount - a.reviewCount);
    /* Best average first. Where two pieces average the same, the one more
       people rated goes first: four and a half stars from forty shoppers is a
       surer thing than the same from three. */
    case "rating":
      return out.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    /* Deepest reduction first, which is the order an offers page is read in.
       A piece at full price counts as nothing off, so it falls to the end
       rather than landing among the bargains. */
    case "discount":
      return out.sort(
        (a, b) =>
          (discountPercent(b) ?? 0) - (discountPercent(a) ?? 0) ||
          effectivePrice(a) - effectivePrice(b),
      );
    default:
      return out.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          Number(b.isBestSeller) - Number(a.isBestSeller) ||
          b.rating - a.rating,
      );
  }
}

export function filterProducts(
  source: Product[],
  filters: ProductFilterState,
): Product[] {
  let out = source;

  const q = filters.query.trim().toLowerCase();
  if (q) {
    const index = searchIndex();
    out = out.filter((p) => (index.get(p.id) ?? "").includes(q));
  }

  if (filters.categories.length)
    out = out.filter((p) => filters.categories.includes(p.categorySlug));

  if (filters.subcategories.length)
    out = out.filter((p) => filters.subcategories.includes(p.subcategorySlug));

  if (filters.sizes.length)
    out = out.filter((p) =>
      filters.sizes.some((s) =>
        p.variants.some((v) => v.size === s && v.stock > 0),
      ),
    );

  if (filters.colors.length)
    out = out.filter((p) => p.colors.some((c) => filters.colors.includes(c.slug)));

  out = out.filter((p) => {
    const price = effectivePrice(p);
    return price >= filters.minPrice && price <= filters.maxPrice;
  });

  if (filters.rating)
    out = out.filter((p) => Math.round(p.rating) === filters.rating);

  if (filters.inStockOnly) out = out.filter((p) => isInStock(p));
  if (filters.onSaleOnly) out = out.filter((p) => Boolean(p.salePrice));

  return sortProducts(out, filters.sort);
}

/** Facet counts so the filter rail can show how many products match. */
export function buildFacets(source: Product[]) {
  const sizes = new Map<string, number>();
  const colors = new Map<string, number>();
  const subcategories = new Map<string, number>();
  /* Every row, including the empty ones: the rail shows all five and greys out
     the ones nothing falls into, so the shape of the box does not change as
     the catalogue does. */
  const ratings = new Map<number, number>([[1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]);

  for (const p of source) {
    for (const s of p.sizes) sizes.set(s, (sizes.get(s) ?? 0) + 1);
    for (const c of p.colors) colors.set(c.slug, (colors.get(c.slug) ?? 0) + 1);
    subcategories.set(
      p.subcategorySlug,
      (subcategories.get(p.subcategorySlug) ?? 0) + 1,
    );

    const star = Math.min(5, Math.max(1, Math.round(p.rating)));
    ratings.set(star, (ratings.get(star) ?? 0) + 1);
  }
  return { sizes, colors, subcategories, ratings };
}

/**
 * The best-rated pieces, for the rail beside the grid. Reviews break a tie, so
 * a lone five-star review does not outrank a piece a hundred people liked.
 */
export function topRatedProducts(limit = 6, source: Product[] = getProducts()): Product[] {
  return [...source]
    .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    .slice(0, limit);
}
