"use client";

import { Check, Eye, Heart, Link2, Scale } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PriceDisplay } from "@/components/ui/Primitives";
import { ColorSwatch } from "@/components/product/Selectors";
import QuickViewModal from "@/components/product/QuickViewModal";
import { useProductActions } from "@/components/product/useProductActions";
import { useI18n } from "@/i18n/LocaleProvider";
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
  const { t, locale } = useI18n();
  const a = useProductActions(product);

  return (
    <>
      {/* `card-hover` lifts the card, and the overlays below only appear where
          a real pointer can leave them again; see globals.css. */}
      <article className="card card-hover group relative flex flex-col p-2.5 sm:p-3">
        <div className="media-frame">
          <Link href={a.href} className="block" aria-label={pick(product.name, locale)}>
            <span className="relative block aspect-[4/5] w-full">
              <Image
                src={a.image}
                alt={pick(product.name, locale)}
                fill
                sizes={sizes}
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
                  sizes={sizes}
                  aria-hidden
                  className="img-zoom object-cover object-center opacity-0 transition-opacity duration-600 group-hover:opacity-100"
                />
              )}
            </span>
          </Link>

          <ProductBadges
            product={product}
            inStock={a.inStock}
            discount={a.discount}
            className="start-3 top-3 items-start"
          />

          {/* Actions. On a touch screen they stay put, because there is no
              hover to reveal them with. */}
          <div className="card-actions absolute end-3 top-3 flex flex-col gap-2">
            <ProductActionButtons actions={a} />
          </div>

          {/* Add to bag, across the foot of the picture */}
          <button
            type="button"
            onClick={a.addOrChoose}
            disabled={!a.inStock}
            className="card-cta absolute inset-x-0 bottom-0 bg-ink-900 py-3.5 text-center font-label text-[0.8125rem] font-semibold uppercase tracking-wider2 text-ivory transition-colors duration-250 hover:bg-gold-500 hover:text-ink-900 disabled:cursor-not-allowed disabled:bg-ink-600"
          >
            {a.inStock ? t.product.addToCart : t.product.outOfStock}
          </button>
        </div>

        <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
          <Link
            href={a.href}
            className="font-display text-[1.2rem] font-medium leading-snug text-ink-900 transition-colors hover:text-gold-700"
          >
            {pick(product.name, locale)}
          </Link>

          {/* Colours and price share one line — swatches on the leading edge,
              price on the trailing one — which takes a whole row out of the
              card and keeps a grid of them shallower. */}
          <div className="mt-2.5 flex items-center justify-between gap-3">
            {product.colors.length > 1 && (
              <ProductSwatches
                product={product}
                activeColor={a.activeColor}
                onPick={a.setActiveColor}
              />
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
        open={a.quickView}
        onClose={() => a.setQuickView(false)}
      />
    </>
  );
}

/**
 * The stock, discount and range flags, stacked in a corner of the picture.
 * Shared so the list row flies the same flags as the card.
 */
export function ProductBadges({
  product,
  inStock,
  discount,
  hideDiscount = false,
  className,
}: {
  product: Product;
  inStock: boolean;
  discount: number | null;
  /** Set where the reduction is already quoted beside the price. */
  hideDiscount?: boolean;
  className?: string;
}) {
  const { t } = useI18n();

  return (
    <div
      className={cn(
        "pointer-events-none absolute flex flex-col gap-1.5",
        className,
      )}
    >
      {!inStock && <span className="badge badge-ink">{t.product.outOfStock}</span>}
      {inStock && discount && !hideDiscount && (
        <span className="badge badge-berry">{`-${discount}%`}</span>
      )}
      {inStock && product.isNewArrival && (
        <span className="badge badge-gold">{t.product.badgeNew}</span>
      )}
      {inStock && product.isBestSeller && !product.isNewArrival && (
        <span className="badge badge-outline">{t.product.badgeBestSeller}</span>
      )}
    </div>
  );
}

/** The colourways, as pickable swatches that swap the photograph. */
export function ProductSwatches({
  product,
  activeColor,
  onPick,
}: {
  product: Product;
  activeColor: number;
  onPick: (index: number) => void;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      {product.colors.slice(0, 4).map((color, index) => (
        <ColorSwatch
          key={color.slug}
          color={color}
          size="sm"
          selected={index === activeColor}
          onSelect={() => onPick(index)}
        />
      ))}
      {product.colors.length > 4 && (
        <span className="font-label text-[0.82rem] text-ink-600">
          +{product.colors.length - 4}
        </span>
      )}
    </div>
  );
}

/**
 * Wishlist, comparison, quick view and copy link — the four a tile offers,
 * in that order. The card stacks them down the picture and the list row sets
 * them in a line, but they are the same four buttons doing the same four
 * things either way.
 */
export function ProductActionButtons({
  actions,
  shape = "square",
}: {
  actions: ReturnType<typeof useProductActions>;
  /** Square on the picture, round in the list row's action column. */
  shape?: CardActionShape;
}) {
  const { t, f } = useI18n();

  return (
    <>
      <CardAction
        label={
          actions.wished ? t.product.removeFromWishlist : t.product.addToWishlist
        }
        pressed={actions.wished}
        shape={shape}
        onClick={actions.toggleWishlist}
        className={actions.wished ? "text-berry-500" : "hover:text-berry-500"}
      >
        <Heart
          className={cn("h-4 w-4", actions.wished && "fill-current")}
          aria-hidden
        />
      </CardAction>

      <CardAction
        label={
          actions.compared
            ? t.product.removeFromCompare
            : actions.compareFilled
              ? f(t.product.compareFull, { count: actions.maxCompare })
              : t.product.addToCompare
        }
        pressed={actions.compared}
        disabled={actions.compareFilled}
        shape={shape}
        onClick={actions.onCompare}
        className={actions.compared ? "text-gold-700" : "hover:text-gold-700"}
      >
        <Scale className="h-4 w-4" aria-hidden />
      </CardAction>

      <CardAction
        label={t.product.quickView}
        shape={shape}
        onClick={() => actions.setQuickView(true)}
      >
        <Eye className="h-4 w-4" aria-hidden />
      </CardAction>

      <CardAction
        label={actions.copied ? t.product.linkCopied : t.product.copyLink}
        shape={shape}
        onClick={() => void actions.copyLink()}
        className={actions.copied ? "text-emerald-500" : undefined}
      >
        {actions.copied ? (
          <Check className="h-4 w-4" aria-hidden />
        ) : (
          <Link2 className="h-4 w-4" aria-hidden />
        )}
      </CardAction>
    </>
  );
}

/** Square over a photograph, round in a column beside one. */
export type CardActionShape = "square" | "circle";

/**
 * One of the small buttons a product tile offers.
 *
 * Square ones sit on the picture, where a tinted panel reads against the
 * photograph behind it. Round ones stand on the card itself in the list
 * row's action column, so they are outlined rather than tinted. `filled`
 * marks the one action a row exists for — adding to the bag — which is why
 * only ever one of them carries it.
 */
export function CardAction({
  label,
  pressed,
  disabled,
  shape = "square",
  filled = false,
  onClick,
  className,
  children,
}: {
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  shape?: CardActionShape;
  filled?: boolean;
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
        "grid h-11 w-11 shrink-0 place-items-center transition-colors duration-250 disabled:cursor-not-allowed sm:h-10 sm:w-10",
        shape === "circle"
          ? "rounded-full"
          : "rounded-xs bg-ivory/95 shadow-subtle hover:bg-ivory disabled:hover:bg-ivory/95",
        shape === "circle" &&
          (filled
            ? "bg-gold-500 text-ink-900 hover:bg-gold-600 hover:text-ivory disabled:bg-ink-100 disabled:text-ink-400"
            : "border border-ink-200 bg-white text-ink-700 hover:border-gold-400 hover:bg-gold-50 disabled:border-ink-100 disabled:bg-white disabled:text-ink-300"),
        shape === "square" && "text-ink-700 disabled:text-ink-300",
        className,
      )}
    >
      {children}
    </button>
  );
}
