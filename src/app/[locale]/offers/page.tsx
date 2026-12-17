import type { Metadata } from "next";
import { Tag } from "lucide-react";
import CatalogueBrowser from "@/components/product/CatalogueBrowser";
import { ButtonLink } from "@/components/ui/Button";
import { OfferCountdown } from "@/components/ui/OfferCountdown";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/Primitives";
import { getDictionary, format } from "@/i18n";
import { resolveLocale } from "@/i18n/config";
import {
  discountPercent,
  getOnSaleProducts,
} from "@/lib/services/products";
import { ensureCatalogue } from "@/lib/catalogue/server";
import type { ProductFilterState, SortKey } from "@/types";

/* The same keys the shop accepts, so a sorted offers page can be linked to. */
const SORT_KEYS: SortKey[] = [
  "discount",
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "best-selling",
  "rating",
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.meta.offersTitle,
    description: t.meta.offersDescription,
    alternates: { canonical: `/${locale}/offers` },
  };
}

/**
 * The shop's reduced pieces, on a page of their own.
 *
 * It is the catalogue browser over a narrowed catalogue rather than a second
 * browser: the rail, the facet counts, the sorting, the layout switch and the
 * pagination are the ones the shop already has, so a filter fixed here works
 * there too. What the page adds is the promotion around them — how long is
 * left, and how deep the reductions run.
 */
export default async function OffersPage({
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

  const sortParam = first(query.sort);

  const products = getOnSaleProducts();
  /* How deep the reductions run, for the line under the clock. */
  const deepest = products.reduce(
    (best, product) => Math.max(best, discountPercent(product) ?? 0),
    0,
  );

  const initial: Partial<ProductFilterState> = {
    query: first(query.q) ?? "",
    /* Deepest reduction first, which is what the page is for. */
    sort: SORT_KEYS.includes(sortParam as SortKey)
      ? (sortParam as SortKey)
      : "discount",
    /* Every piece here is reduced already. Holding the filter on keeps that
       true after the visitor clears the rail. */
    onSaleOnly: true,
  };

  const header = (
    <PageHeader
      eyebrow={t.nav.todayOffer}
      title={t.offers.title}
      text={t.offers.text}
      crumbs={[{ label: t.common.home, to: "/" }, { label: t.offers.title }]}
    />
  );

  /* Nothing reduced at the moment. Rather than a grid with nothing in it and
     a "clear the filters" button that would not help, the page says so and
     points at the catalogue. */
  if (products.length === 0) {
    return (
      <>
        {header}
        <div className="container-lx">
          <EmptyState
            icon={<Tag className="h-6 w-6" aria-hidden />}
            title={t.offers.empty}
            text={t.offers.emptyText}
            action={
              <ButtonLink href={`/${locale}/shop`} variant="gold">
                {t.offers.shopNow}
              </ButtonLink>
            }
          />
        </div>
      </>
    );
  }

  return (
    <>
      {header}

      {/* The promotion itself: what is left on the clock, and how far the
          reductions go. */}
      <section className="border-b border-ink-100 bg-gold-50/60">
        <div className="container-lx flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {/* `lining-nums`: the display serif sets figures as old-style by
                default, where 1 and 8 drop below the line and "11 pieces, 18%
                off" is a guess rather than a reading. This line is mostly
                numbers, so they are asked to stand at full height. */}
            <p className="font-display text-[1.35rem] font-medium lining-nums tabular-nums text-ink-900">
              {products.length === 1
                ? format(t.offers.summaryOne, { percent: deepest })
                : format(t.offers.summary, {
                    count: products.length,
                    percent: deepest,
                  })}
            </p>
            <p className="body-sm mt-1.5">{t.offers.summaryText}</p>
          </div>
          <OfferCountdown align="end" className="shrink-0" />
        </div>
      </section>

      <CatalogueBrowser products={products} initial={initial} lockedOnSale />
    </>
  );
}
