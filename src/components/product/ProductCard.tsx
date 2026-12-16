"use client";

import { Check, Eye, Heart, Link2, Scale } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { PriceDisplay } from "@/components/ui/Primitives";
import { ColorSwatch } from "@/components/product/Selectors";
import QuickViewModal from "@/components/product/QuickViewModal";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import {
  availableColors,
  availableSizes,
  discountPercent,
  isInStock,
} from "@/lib/services/products";
import { returnToQuery } from "@/lib/returnTo";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";
import { pick } from "@/i18n/config";

export default function ProductCard({
  product,
  priority = false,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 50vw",
}: {
  product: Product;
  priority?: boolean;
  sizes?: string;
}) {
  const { t, f, locale, path } = useI18n();
  const {
    isWished,
    toggleWishlist,
    addToCart,
    hydrated,
    isCompared,
    toggleCompare,
    compareFull,
    maxCompare,
  } = useStore();
  const { ready, signedIn } = useAuth();
  const router = useRouter();
  const [activeColor, setActiveColor] = useState(0);
  const [quickView, setQuickView] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const inStock = isInStock(product);
  const discount = discountPercent(product);
  const wished = hydrated && isWished(product.id);
  const compared = hydrated && isCompared(product.id);
  /* Only a signed-in shopper can fill the list, so only they can find it
     full. A guest is sent to sign in before any of this matters. */
  const compareFilled = hydrated && signedIn && !compared && compareFull;

  const colorIndex = product.colors[activeColor]?.imageIndex ?? 0;
  const image = product.images[colorIndex] ?? product.images[0];
  const hoverImage =
    product.images.length > 1
      ? product.images[(colorIndex + 1) % product.images.length]
      : null;

  const href = path(`/product/${product.slug}`);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${href}`,
      );
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard access can be refused; the product link stays reachable
         through the card itself, so there is nothing to recover from. */
    }
  };

  /*
   * Every style is sold in several sizes and colours, so adding straight from
   * the card would be guessing at the order. Where exactly one of each is in
   * stock there is nothing to guess and the piece goes into the bag; otherwise
   * the quick view opens on the choice. The bar never does nothing.
   */
  const onlySize = availableSizes(product);
  const onlyColor = availableColors(product);
  const oneChoice = onlySize.length === 1 && onlyColor.length === 1;

  /*
   * Comparing belongs to an account, so a guest is taken to sign in first and
   * brought back to the page they were reading - with the piece still in
   * front of them, one click from the comparison - rather than to an empty
   * comparison page.
   */
  const onCompare = () => {
    if (!ready) return;
    if (!signedIn) {
      router.push(path(`/login${returnToQuery(window.location.pathname)}`));
      return;
    }
    toggleCompare(product.id);
  };

  const addOrChoose = () => {
    if (!inStock) return;
    if (oneChoice) {
      addToCart(product, onlySize[0], onlyColor[0].slug);
      return;
    }
    setQuickView(true);
  };

  return (
    <>
      {/* `card-hover` lifts the card, and the overlays below only appear where
          a real pointer can leave them again; see globals.css. */}
      <article className="card card-hover group relative flex flex-col p-2.5 sm:p-3">
        <div className="media-frame">
          <Link href={href} className="block" aria-label={pick(product.name, locale)}>
            <span className="relative block aspect-[4/5] w-full">
              <Image
                src={image}
                alt={pick(product.name, locale)}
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

          {/* Actions. On a touch screen they stay put, because there is no
              hover to reveal them with. */}
          <div className="card-actions absolute end-3 top-3 flex flex-col gap-2">
            <CardAction
              label={wished ? t.product.removeFromWishlist : t.product.addToWishlist}
              pressed={wished}
              onClick={() => toggleWishlist(product.id)}
              className={wished ? "text-berry-500" : "hover:text-berry-500"}
            >
              <Heart className={cn("h-4 w-4", wished && "fill-current")} aria-hidden />
            </CardAction>

            <CardAction
              label={
                compared
                  ? t.product.removeFromCompare
                  : compareFilled
                    ? f(t.product.compareFull, { count: maxCompare })
                    : t.product.addToCompare
              }
              pressed={compared}
              disabled={compareFilled}
              onClick={onCompare}
              className={compared ? "text-gold-700" : "hover:text-gold-700"}
            >
              <Scale className="h-4 w-4" aria-hidden />
            </CardAction>

            <CardAction
              label={t.product.quickView}
              onClick={() => setQuickView(true)}
            >
              <Eye className="h-4 w-4" aria-hidden />
            </CardAction>

            <CardAction
              label={copied ? t.product.linkCopied : t.product.copyLink}
              onClick={copyLink}
              className={copied ? "text-emerald-500" : undefined}
            >
              {copied ? (
                <Check className="h-4 w-4" aria-hidden />
              ) : (
                <Link2 className="h-4 w-4" aria-hidden />
              )}
            </CardAction>
          </div>

          {/* Add to bag, across the foot of the picture */}
          <button
            type="button"
            onClick={addOrChoose}
            disabled={!inStock}
            className="card-cta absolute inset-x-0 bottom-0 bg-ink-900 py-3.5 text-center font-label text-[0.8125rem] font-semibold uppercase tracking-wider2 text-ivory transition-colors duration-250 hover:bg-gold-500 hover:text-ink-900 disabled:cursor-not-allowed disabled:bg-ink-600"
          >
            {inStock ? t.product.addToCart : t.product.outOfStock}
          </button>
        </div>

        <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
          <Link
            href={href}
            className="font-display text-[1.2rem] font-medium leading-snug text-ink-900 transition-colors hover:text-gold-700"
          >
            {pick(product.name, locale)}
          </Link>

          {/* Colours and price share one line — swatches on the leading edge,
              price on the trailing one — which takes a whole row out of the
              card and keeps a grid of them shallower. */}
          <div className="mt-2.5 flex items-center justify-between gap-3">
            {product.colors.length > 1 && (
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                {product.colors.slice(0, 4).map((color, index) => (
                  <ColorSwatch
                    key={color.slug}
                    color={color}
                    size="sm"
                    selected={index === activeColor}
                    onSelect={() => setActiveColor(index)}
                  />
                ))}
                {product.colors.length > 4 && (
                  <span className="font-label text-[0.82rem] text-ink-600">
                    +{product.colors.length - 4}
                  </span>
                )}
              </div>
            )}

            {/* `ms-auto` holds the price on the trailing edge even when the
                style comes in one colour and there are no swatches. */}
            <PriceDisplay
              price={product.price}
              salePrice={product.salePrice}
              className="ms-auto shrink-0 justify-end"
            />
          </div>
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

/** One of the square buttons stacked on the picture. */
function CardAction({
  label,
  pressed,
  disabled,
  onClick,
  className,
  children,
}: {
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn(
        "grid h-11 w-11 place-items-center rounded-xs bg-ivory/95 text-ink-700 shadow-subtle transition-colors duration-250 hover:bg-ivory disabled:cursor-not-allowed disabled:text-ink-300 disabled:hover:bg-ivory/95 sm:h-10 sm:w-10",
        className,
      )}
    >
      {children}
    </button>
  );
}
