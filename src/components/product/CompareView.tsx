"use client";

import { Scale, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import {
  EmptyState,
  PriceDisplay,
  ProductGridSkeleton,
  ProductRating,
} from "@/components/ui/Primitives";
import { SignInRequired } from "@/components/account/SignInRequired";
import QuickViewModal from "@/components/product/QuickViewModal";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { REQUIRE_SIGN_IN } from "@/lib/access";
import {
  availableColors,
  availableSizes,
  getCategoryBySlug,
  getProductsByIds,
  getSubcategory,
  isInStock,
} from "@/lib/services/products";
import type { Product } from "@/types";
import { pick } from "@/i18n/config";

export default function CompareView() {
  const { t, f, path } = useI18n();
  const {
    compare,
    removeFromCompare,
    clearCompare,
    hydrated,
    maxCompare,
  } = useStore();
  const { ready, signedIn } = useAuth();

  const products = useMemo(() => getProductsByIds(compare), [compare]);

  /* `ready` as well as `hydrated`: until the session has been checked there is
     no telling a signed-in shopper from a guest, and guessing either way would
     flash the wrong page. */
  if (!hydrated || !ready) {
    return (
      <div className="container-lx py-section-sm">
        <ProductGridSkeleton count={3} />
      </div>
    );
  }

  /* Comparing belongs to an account, the same as the wishlist — and like the
     wishlist its gate is held open for now, so a guest can put pieces side by
     side in this browser; see src/lib/access.ts. */
  if (REQUIRE_SIGN_IN && !signedIn) {
    return (
      <SignInRequired
        title={t.compare.signInRequired}
        text={t.compare.signInRequiredText}
        next="/compare"
      />
    );
  }

  if (products.length === 0) {
    return (
      <div className="container-lx">
        <EmptyState
          icon={<Scale className="h-6 w-6" aria-hidden />}
          title={t.compare.empty}
          text={t.compare.emptyText}
          action={
            <ButtonLink href={path("/shop")} variant="gold">
              {t.compare.shopNow}
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const free = maxCompare - products.length;
  const roomLabel =
    free === 0
      ? t.compare.slotsNone
      : free === 1
        ? t.compare.slotsOne
        : f(t.compare.slotsLeft, { count: free });

  return (
    <div className="container-lx py-section-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-label text-[0.8125rem] uppercase tracking-wider2 text-ink-500">
          {products.length === 1
            ? t.compare.itemsOne
            : f(t.compare.itemsMany, { count: products.length })}
          <span className="ms-3 normal-case tracking-normal text-ink-400">
            {roomLabel}
          </span>
        </p>
        <Button
          variant="danger"
          size="sm"
          onClick={() => {
            if (window.confirm(t.compare.clearConfirm)) clearCompare();
          }}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          {t.compare.clearAll}
        </Button>
      </div>

      {/* One piece on its own has nothing to be measured against. */}
      {products.length === 1 && (
        <p className="mt-4 rounded-xs border border-gold-200 bg-gold-50 px-4 py-3 text-[0.9rem] text-ink-700">
          {t.compare.addMore}
        </p>
      )}

      <CompareTable products={products} onRemove={removeFromCompare} />
    </div>
  );
}

/* ---------- The table ---------- */

/**
 * One line of the comparison: a label down the side and a cell per product.
 * `same` marks a line every product answers identically, which is worth
 * saying — it tells the shopper this is not what separates them.
 */
type Row = {
  key: string;
  label: string;
  cells: React.ReactNode[];
  values: string[];
};

function CompareTable({
  products,
  onRemove,
}: {
  products: Product[];
  onRemove: (productId: string) => void;
}) {
  const { t, f, locale, path } = useI18n();
  const { addToCart } = useStore();
  const [quickView, setQuickView] = useState<Product | null>(null);

  /* The same bargain the product card strikes: where exactly one size and one
     colour are in stock there is nothing to choose and the piece goes into the
     bag; otherwise the quick view opens on the choice. A button that said "add
     to cart" and only opened the product page would be telling a small lie. */
  const addOrChoose = (product: Product) => {
    const sizes = availableSizes(product);
    const colours = availableColors(product);
    if (sizes.length === 1 && colours.length === 1) {
      addToCart(product, sizes[0], colours[0].slug);
      return;
    }
    setQuickView(product);
  };

  const rows: Row[] = [
    {
      key: "price",
      label: t.compare.price,
      values: products.map((p) => String(p.salePrice ?? p.price)),
      cells: products.map((p) => (
        <PriceDisplay key={p.id} price={p.price} salePrice={p.salePrice} />
      )),
    },
    {
      key: "rating",
      label: t.product.rating,
      values: products.map((p) => `${p.rating}:${p.reviewCount}`),
      cells: products.map((p) => (
        <span key={p.id} className="flex flex-col gap-1">
          <ProductRating rating={p.rating} count={p.reviewCount} showCount={false} />
          <span className="font-label text-[0.8rem] text-ink-500">
            {p.reviewCount === 1
              ? t.product.oneReview
              : f(t.product.reviews, { count: p.reviewCount })}
          </span>
        </span>
      )),
    },
    {
      key: "availability",
      label: t.compare.availability,
      values: products.map((p) => (isInStock(p) ? "in" : "out")),
      cells: products.map((p) => (
        <span
          key={p.id}
          className={
            isInStock(p)
              ? "badge badge-outline"
              : "badge badge-ink"
          }
        >
          {isInStock(p) ? t.product.inStock : t.product.outOfStock}
        </span>
      )),
    },
    {
      key: "category",
      label: t.shop.category,
      values: products.map((p) => `${p.categorySlug}/${p.subcategorySlug}`),
      cells: products.map((p) => {
        const category = getCategoryBySlug(p.categorySlug);
        const sub = getSubcategory(p.categorySlug, p.subcategorySlug);
        return (
          <span key={p.id} className="text-ink-700">
            {sub ? pick(sub.name, locale) : "—"}
            {category && (
              <span className="block text-[0.82rem] text-ink-500">
                {pick(category.name, locale)}
              </span>
            )}
          </span>
        );
      }),
    },
    {
      key: "sizes",
      label: t.product.sizesAvailable,
      values: products.map((p) => availableSizes(p).join(",")),
      cells: products.map((p) => {
        const inStock = availableSizes(p);
        return (
          <span key={p.id} className="flex flex-wrap gap-1.5">
            {p.sizes.map((size) => (
              <span
                key={size}
                className={
                  inStock.includes(size)
                    ? "inline-grid h-7 min-w-7 place-items-center rounded-xs border border-ink-200 px-1.5 font-label text-[0.75rem] text-ink-700"
                    : "inline-grid h-7 min-w-7 place-items-center rounded-xs border border-dashed border-ink-100 px-1.5 font-label text-[0.75rem] text-ink-300 line-through"
                }
              >
                {size}
              </span>
            ))}
          </span>
        );
      }),
    },
    {
      key: "colours",
      label: t.product.coloursAvailable,
      values: products.map((p) => p.colors.map((c) => c.slug).join(",")),
      cells: products.map((p) => (
        <span key={p.id} className="flex flex-wrap items-center gap-1.5">
          {p.colors.map((colour) => (
            /* Named through role and label rather than a hidden span: an
               `sr-only` span is absolutely positioned, and with nothing
               positioned above it inside the scrolling table it resolved
               against the document and pushed the page sideways. */
            <span
              key={colour.slug}
              role="img"
              aria-label={pick(colour.name, locale)}
              title={pick(colour.name, locale)}
              className="block h-6 w-6 rounded-full ring-1 ring-ink-100"
              style={{
                background: `linear-gradient(135deg, ${colour.hex} 0%, ${colour.shadeHex} 100%)`,
              }}
            />
          ))}
        </span>
      )),
    },
    {
      key: "fabric",
      label: t.product.fabric,
      values: products.map((p) => pick(p.fabric, locale)),
      cells: products.map((p) => (
        <span key={p.id} className="text-ink-700">{pick(p.fabric, locale)}</span>
      )),
    },
    {
      key: "fit",
      label: t.product.fit,
      values: products.map((p) => pick(p.fit, locale)),
      cells: products.map((p) => (
        <span key={p.id} className="text-ink-700">{pick(p.fit, locale)}</span>
      )),
    },
    {
      key: "care",
      label: t.product.care,
      values: products.map((p) => pick(p.care, locale)),
      cells: products.map((p) => (
        <span key={p.id} className="text-ink-700">{pick(p.care, locale)}</span>
      )),
    },
    {
      key: "sku",
      label: t.product.sku,
      values: products.map((p) => p.sku),
      cells: products.map((p) => (
        <span key={p.id} className="font-label text-[0.85rem] text-ink-600">
          {p.sku}
        </span>
      )),
    },
  ];

  /* Columns are sized so four fit a laptop and two do not stretch to the
     width of the page; narrower than that the table scrolls sideways inside
     its own box rather than pushing the page out. */
  const columnWidth = "min-w-[13.5rem] w-[13.5rem] sm:min-w-[15rem] sm:w-[15rem]";

  return (
    <div className="mt-8 overflow-x-auto pb-2">
      <table className="w-auto border-collapse text-start align-top">
        <caption className="sr-only">{t.compare.title}</caption>

        <thead>
          <tr>
            <th
              scope="row"
              className="sticky start-0 z-10 w-32 min-w-32 bg-ivory pe-5 text-start align-bottom sm:w-44 sm:min-w-44"
            >
              <span className="eyebrow">{t.compare.product}</span>
            </th>

            {products.map((product) => (
              <th
                key={product.id}
                scope="col"
                className={`${columnWidth} border-b border-ink-100 p-3 text-start align-top font-normal`}
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onRemove(product.id)}
                    aria-label={`${t.compare.remove}: ${pick(product.name, locale)}`}
                    title={t.compare.remove}
                    className="absolute end-0 top-0 z-10 grid h-8 w-8 place-items-center rounded-xs bg-ivory/95 text-ink-500 shadow-subtle transition-colors duration-250 hover:bg-ivory hover:text-berry-600"
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </button>

                  <Link
                    href={path(`/product/${product.slug}`)}
                    className="group block"
                  >
                    <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-card bg-ink-50">
                      <Image
                        src={product.images[0]}
                        alt={pick(product.name, locale)}
                        fill
                        sizes="(min-width: 640px) 15rem, 13.5rem"
                        className="object-cover transition-transform duration-600 ease-premium group-hover:scale-105"
                      />
                    </span>
                    <span className="mt-3 block font-display text-[1.05rem] leading-snug text-ink-900 transition-colors group-hover:text-gold-700">
                      {pick(product.name, locale)}
                    </span>
                  </Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => {
            /* A line every piece answers the same way is not what separates
               them, so it is set back and says so. */
            const same =
              products.length > 1 && row.values.every((v) => v === row.values[0]);

            return (
              <tr key={row.key} className="border-b border-ink-100">
                <th
                  scope="row"
                  className="sticky start-0 z-10 bg-ivory py-4 pe-5 text-start align-top"
                >
                  <span className="font-label text-[0.8rem] font-semibold uppercase tracking-wider2 text-ink-700">
                    {row.label}
                  </span>
                  {same && (
                    <span className="mt-1 block font-label text-[0.72rem] normal-case tracking-normal text-ink-400">
                      {t.compare.sameEverywhere}
                    </span>
                  )}
                </th>

                {row.cells.map((cell, index) => (
                  <td
                    key={products[index].id}
                    className={`${columnWidth} p-3 align-top text-[0.92rem] ${
                      same ? "text-ink-500" : "text-ink-800"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}

          {/* What to do about it, under each column. */}
          <tr>
            <td className="sticky start-0 z-10 bg-ivory py-4 pe-5" />
            {products.map((product) => {
              const stocked = isInStock(product);
              return (
                <td key={product.id} className={`${columnWidth} p-3 align-top`}>
                  <div className="flex flex-col gap-2">
                    {stocked ? (
                      <Button
                        variant="gold"
                        size="sm"
                        fullWidth
                        onClick={() => addOrChoose(product)}
                      >
                        {t.product.addToCart}
                      </Button>
                    ) : (
                      <ButtonLink
                        href={path(`/product/${product.slug}`)}
                        variant="outline"
                        size="sm"
                        fullWidth
                      >
                        {t.product.viewDetails}
                      </ButtonLink>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      fullWidth
                      onClick={() => onRemove(product.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      {t.compare.remove}
                    </Button>
                  </div>
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>

      {quickView && (
        <QuickViewModal
          product={quickView}
          open
          onClose={() => setQuickView(null)}
        />
      )}
    </div>
  );
}
