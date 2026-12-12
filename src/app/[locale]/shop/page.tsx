import type { Metadata } from "next";
import CatalogueBrowser from "@/components/product/CatalogueBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getDictionary, format } from "@/i18n";
import { resolveLocale } from "@/i18n/config";
import { getProducts } from "@/lib/services/products";
import type { ProductFilterState, SortKey } from "@/types";

const SORT_KEYS: SortKey[] = [
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "best-selling",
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
  const t = getDictionary(locale);

  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

  const q = first(query.q) ?? "";
  const sortParam = first(query.sort);
  const availability = first(query.availability);

  const initial: Partial<ProductFilterState> = {
    query: q,
    sort: SORT_KEYS.includes(sortParam as SortKey)
      ? (sortParam as SortKey)
      : "featured",
    onSaleOnly: availability === "on-sale",
    inStockOnly: availability === "in-stock",
  };

  return (
    <>
      <PageHeader
        eyebrow={t.nav.shop}
        title={q ? format(t.shop.searchFor, { query: q }) : t.shop.title}
        text={t.shop.text}
        crumbs={[
          { label: t.common.home, to: "/" },
          { label: t.shop.title },
        ]}
      />
      <CatalogueBrowser products={getProducts()} initial={initial} />
    </>
  );
}
