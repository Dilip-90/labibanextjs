"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { PriceDisplay, ProductRating } from "@/components/ui/Primitives";
import QuickViewModal from "@/components/product/QuickViewModal";
import {
  CardAction,
  ProductActionButtons,
  ProductBadges,
  ProductSwatches,
} from "@/components/product/ProductCard";
import { useProductActions } from "@/components/product/useProductActions";
import { StaggerGroup, StaggerItem } from "@/components/ui/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";
import { availableSizes } from "@/lib/services/products";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";
import { pick } from "@/i18n/config";

/*
 * The same pieces the grid shows, set as rows instead of tiles.
 *
 * A row reads in four columns: the photograph, who the piece is and what it
 * costs, what it is made of, and what you can do with it. The width a tile
 * has none of goes on the specification — fabric, fit, care, the sizes still
 * in stock — so a shopper can compare two pieces by reading down the page
 * rather than opening each one.
 *
 * Nothing here is a second source of truth: every control comes from the
 * card's own hook and components, so a change to what comparing or adding to
 * the bag does reaches both layouts at once.
 */
export default function ProductList({
  products,
  priorityCount = 0,
  className,
}: {
  products: Product[];
  priorityCount?: number;
  className?: string;
}) {
  return (
    <StaggerGroup className={cn("flex flex-col gap-5", className)}>
      {products.map((product, index) => (
        <StaggerItem key={product.id} index={index}>
          <ProductListItem product={product} priority={index < priorityCount} />
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}

function ProductListItem({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { t, f, locale } = useI18n();
  const a = useProductActions(product);

  /* Only the sizes a shopper could actually order. A row has room to say so,
     where the tile can only hint at it. */
  const sizes = availableSizes(product);

  /*
   * The specification, drawn from the piece itself rather than written out
   * here. A row with nothing recorded for one of these simply shows fewer
   * bullets instead of a label with nothing after it.
   */
  const features: { label: string; value: string }[] = [
    { label: t.product.sku, value: product.sku },
    { label: t.product.fabric, value: pick(product.fabric, locale) },
    { label: t.product.fit, value: pick(product.fit, locale) },
    { label: t.product.care, value: pick(product.care, locale) },
    { label: t.shop.size, value: sizes.join(", ") },
  ].filter((row) => row.value.trim().length > 0);

  const imageSizes = "(min-width: 1024px) 15rem, (min-width: 640px) 13rem, 7.5rem";

  return (
    <>
      <article className="card card-hover group relative p-3 sm:p-4">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch lg:gap-6">
          {/* Below a wide screen the photograph and the name sit abreast and
              the specification goes underneath; at `lg` this wrapper
              disappears and all four columns become one row. */}
          <div className="flex gap-4 sm:gap-5 lg:contents">
            {/* 1. The photograph */}
            <div className="media-frame relative w-[7.5rem] shrink-0 self-start sm:w-[13rem] lg:w-[14rem]">
              <Link
                href={a.href}
                className="block"
                aria-label={pick(product.name, locale)}
              >
                <span className="relative block aspect-[4/5] w-full">
                  <Image
                    src={a.image}
                    alt={pick(product.name, locale)}
                    fill
                    sizes={imageSizes}
                    priority={priority}
                    className={cn(
                      "img-zoom object-cover object-center",
                      a.hoverImage && "group-hover:opacity-0",
                    )}
                  />
                  {a.hoverImage && (
                    <Image
                      src={a.hoverImage}
                      alt=""
                      fill
                      sizes={imageSizes}
                      aria-hidden
                      className="img-zoom object-cover object-center opacity-0 transition-opacity duration-600 group-hover:opacity-100"
                    />
                  )}
                </span>
              </Link>

              {/* The reduction is quoted under the price in this layout, so
                  the picture flies only the flags the price cannot: sold out,
                  newly in, best selling. */}
              <ProductBadges
                product={product}
                inStock={a.inStock}
                discount={a.discount}
                hideDiscount
                className="start-2 top-2 items-start sm:start-3 sm:top-3"
              />
            </div>

            {/* 2. Who it is, and what it costs */}
            <div className="flex min-w-0 flex-col justify-center lg:w-[15rem] lg:shrink-0">
              <Link
                href={a.href}
                className="font-display text-[1.2rem] font-medium leading-snug text-ink-900 transition-colors hover:text-gold-700 sm:text-[1.35rem]"
              >
                {pick(product.name, locale)}
              </Link>

              <div className="mt-2">
                <ProductRating rating={product.rating} count={product.reviewCount} />
              </div>

              <PriceDisplay
                price={product.price}
                salePrice={product.salePrice}
                strikeFirst
                className="mt-2.5"
              />

              {a.discount !== null && a.inStock && (
                <p className="mt-2.5">
                  <span className="badge badge-outline">
                    {f(t.product.percentOff, { percent: a.discount })}
                  </span>
                </p>
              )}

              {product.colors.length > 1 && (
                <div className="mt-3">
                  <ProductSwatches
                    product={product}
                    activeColor={a.activeColor}
                    onPick={a.setActiveColor}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 3. What it is made of. A dashed rule divides it from the name —
              across the top where the columns are stacked, down the leading
              edge once they are side by side. */}
          <div className="min-w-0 flex-1 border-t border-dashed border-ink-200 pt-4 lg:border-s lg:border-t-0 lg:pe-2 lg:ps-6 lg:pt-1">
            <h3 className="font-label text-[0.95rem] font-semibold text-ink-900">
              {t.product.keyFeatures}
            </h3>
            <ul className="mt-2.5 space-y-1.5 ps-4">
              {features.map((row) => (
                <li
                  key={row.label}
                  className="list-disc text-[0.86rem] leading-relaxed text-ink-600 marker:text-ink-300"
                >
                  <span className="text-ink-700">{row.label}:</span> {row.value}
                </li>
              ))}
            </ul>
          </div>

          {/* 4. What you can do with it. A line along the foot while the row
              is stacked, a column down the trailing edge once it is not. */}
          <div className="flex shrink-0 flex-row items-center gap-2 border-t border-dashed border-ink-200 pt-4 lg:flex-col lg:justify-center lg:gap-2.5 lg:border-0 lg:pt-0">
            <ProductActionButtons actions={a} shape="circle" />

            {/* Adding to the bag is the one thing the row is for, so it is
                the only filled button on it. */}
            <CardAction
              label={a.inStock ? t.product.addToCart : t.product.outOfStock}
              shape="circle"
              filled
              disabled={!a.inStock}
              onClick={a.addOrChoose}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden />
            </CardAction>
          </div>
        </div>
      </article>

      <QuickViewModal
        product={product}
        open={a.quickView}
        onClose={() => a.setQuickView(false)}
      />
    </>
  );
}
