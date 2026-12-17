import type { Metadata } from "next";
import CatalogueBrowser from "@/components/product/CatalogueBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getDictionary, format } from "@/i18n";
import { resolveLocale } from "@/i18n/config";
import {
  getCategoryBySlug,
  getProducts,
  getSubcategory,
} from "@/lib/services/products";
import { ensureCatalogue } from "@/lib/catalogue/server";
import type { ProductFilterState, SortKey } from "@/types";
import { pick } from "@/i18n/config";

const SORT_KEYS: SortKey[] = [
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "best-selling",
  "rating",
  "discount",
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.meta.shopTitle,
    description: t.meta.shopDescription,
    alternates: { canonical: `/${locale}/shop` },
  };
}

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = resolveLocale((await params).locale);
  const query = await searchParams;
  await ensureCatalogue();

  const t = getDictionary(locale);

  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

  const q = first(query.q) ?? "";
  const sortParam = first(query.sort);
  const availability = first(query.availability);

  /*
   * `category` and `subcategory` come from the header search bar's scope menu.
   * Both are looked up rather than trusted, so an unknown slug falls back to
   * the whole catalogue instead of rendering an empty grid.
   */
  const category = getCategoryBySlug(first(query.category) ?? "");
  const subcategory = category
    ? getSubcategory(category.slug, first(query.subcategory) ?? "")
    : undefined;

  const initial: Partial<ProductFilterState> = {
    query: q,
    sort: SORT_KEYS.includes(sortParam as SortKey)
      ? (sortParam as SortKey)
      : "featured",
    onSaleOnly: availability === "on-sale",
    inStockOnly: availability === "in-stock",
    categories: category ? [category.slug] : [],
    subcategories: subcategory ? [subcategory.slug] : [],
  };

  /* The heading names whichever of the three the visitor actually asked for. */
  const scopeName = subcategory
    ? pick(subcategory.name, locale)
    : category
      ? pick(category.name, locale)
      : undefined;
  const title = q
    ? format(t.shop.searchFor, { query: q })
    : (scopeName ?? t.shop.title);

  return (
    <>
      <PageHeader
        eyebrow={t.nav.shop}
        title={title}
        text={t.shop.text}
        crumbs={[
          { label: t.common.home, to: "/" },
          ...(scopeName
            ? [{ label: t.shop.title, to: "/shop" }, { label: scopeName }]
            : [{ label: t.shop.title }]),
        ]}
      />
      <CatalogueBrowser products={getProducts()} initial={initial} />
    </>
  );
}
