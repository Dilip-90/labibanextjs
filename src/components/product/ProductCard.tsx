"use client";

import { motion } from "motion/react";
import { Eye, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PriceDisplay, ProductRating } from "@/components/ui/Primitives";
import { ColorSwatch } from "@/components/product/Selectors";
import QuickViewModal from "@/components/product/QuickViewModal";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { discountPercent, isInStock } from "@/lib/services/products";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";

export default function ProductCard({
  product,
  priority = false,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 50vw",
}: {
  product: Product;
  priority?: boolean;
  sizes?: string;
}) {
  const { t, locale, path } = useI18n();
  const { isWished, toggleWishlist, hydrated } = useStore();
  const [activeColor, setActiveColor] = useState(0);
  const [quickView, setQuickView] = useState(false);

  const inStock = isInStock(product);
  const discount = discountPercent(product);
  const wished = hydrated && isWished(product.id);

  const colorIndex = product.colors[activeColor]?.imageIndex ?? 0;
  const image = product.images[colorIndex] ?? product.images[0];
  const hoverImage =
    product.images.length > 1
      ? product.images[(colorIndex + 1) % product.images.length]
      : null;

  return (
    <>
      {/* `card-hover` lifts the card, but only where a real pointer can leave
          it again; see globals.css. */}
      <article className="card card-hover group relative flex flex-col p-2.5 sm:p-3">
        <div className="media-frame">
          <Link
            href={path(`/product/${product.slug}`)}
            className="block"
            aria-label={product.name[locale]}
          >
            <span className="relative block aspect-[4/5] w-full">
              <Image
                src={image}
                alt={product.name[locale]}
                fill
                sizes={sizes}
                priority={priority}
                className={cn(
                  "img-zoom object-cover object-center",
                  hoverImage && "group-hover:opacity-0",
                )}
              />
              {hoverImage && (
                <Image
                  src={hoverImage}
                  alt=""
                  fill
                  sizes={sizes}
                  aria-hidden
                  className="img-zoom object-cover object-center opacity-0 transition-opacity duration-600 group-hover:opacity-100"
                />
              )}
            </span>
          </Link>

          {/* Badges */}
          <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
            {!inStock && (
              <span className="badge badge-ink">{t.product.outOfStock}</span>
            )}
            {inStock && discount && (
              <span className="badge badge-berry">{`-${discount}%`}</span>
            )}
            {inStock && product.isNewArrival && (
              <span className="badge badge-gold">{t.product.badgeNew}</span>
            )}
            {inStock && product.isBestSeller && !product.isNewArrival && (
              <span className="badge badge-outline">
                {t.product.badgeBestSeller}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="absolute end-3 top-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={
                wished ? t.product.removeFromWishlist : t.product.addToWishlist
              }
              aria-pressed={wished}
              className={cn(
                "grid h-11 w-11 place-items-center rounded-full bg-ivory/95 shadow-subtle sm:h-9 sm:w-9 transition-all duration-250 hover:bg-ivory",
                wished ? "text-berry-500" : "text-ink-600 hover:text-berry-500",
              )}
            >
              <Heart
                className={cn("h-4 w-4", wished && "fill-current")}
                aria-hidden
              />
            </button>

            <button
              type="button"
              onClick={() => setQuickView(true)}
              aria-label={t.product.quickView}
              className="hidden h-9 w-9 place-items-center rounded-full bg-ivory/95 text-ink-600 shadow-subtle transition-all duration-250 hover:bg-ivory hover:text-gold-600 sm:grid"
            >
              <Eye className="h-4 w-4" aria-hidden />
            </button>
          </div>

          {/* Quick view bar on larger screens */}
          <motion.div
            initial={false}
            className="absolute inset-x-0 bottom-0 hidden translate-y-full bg-ink-900/90 py-3.5 text-center transition-transform duration-400 ease-premium group-hover:translate-y-0 lg:block"
          >
            <button
              type="button"
              onClick={() => setQuickView(true)}
              className="font-label text-[0.8125rem] font-semibold uppercase tracking-wider2 text-ivory transition-colors hover:text-gold-300"
            >
              {t.product.quickView}
            </button>
          </motion.div>
        </div>

        <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
          <Link
            href={path(`/product/${product.slug}`)}
            className="font-display text-[1.2rem] font-medium leading-snug text-ink-900 transition-colors hover:text-gold-700"
          >
            {product.name[locale]}
          </Link>

          <div className="mt-2">
            <ProductRating
              rating={product.rating}
              count={product.reviewCount}
              showCount={false}
            />
          </div>

          <PriceDisplay
            price={product.price}
            salePrice={product.salePrice}
            className="mt-2"
          />

          {product.colors.length > 1 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {product.colors.slice(0, 5).map((color, index) => (
                <ColorSwatch
                  key={color.slug}
                  color={color}
                  size="sm"
                  selected={index === activeColor}
                  onSelect={() => setActiveColor(index)}
                />
              ))}
              {product.colors.length > 5 && (
                <span className="font-label text-[0.82rem] text-ink-600">
                  +{product.colors.length - 5}
                </span>
              )}
            </div>
          )}
        </div>
      </article>

      <QuickViewModal
        product={product}
        open={quickView}
        onClose={() => setQuickView(false)}
      />
    </>
  );
}
