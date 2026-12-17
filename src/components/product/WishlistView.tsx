"use client";

import { Heart, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  EmptyState,
  PriceDisplay,
  ProductGridSkeleton,
  QuantitySelector,
} from "@/components/ui/Primitives";
import { ColorSelector, SizeSelector } from "@/components/product/Selectors";
import { SignInRequired } from "@/components/account/SignInRequired";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { REQUIRE_SIGN_IN } from "@/lib/access";
import {
  availableColors,
  availableSizes,
  getProductsByIds,
  isInStock,
  variantStock,
} from "@/lib/services/products";
import type { Product, Size } from "@/types";
import { pick } from "@/i18n/config";

export default function WishlistView() {
  const { t, f, locale, path } = useI18n();
  const { wishlist, removeFromWishlist, clearWishlist, hydrated } = useStore();
  const { ready, signedIn } = useAuth();
  const [moving, setMoving] = useState<Product | null>(null);

  const products = useMemo(() => getProductsByIds(wishlist), [wishlist]);

  /* `ready` as well as `hydrated`: until the session has been checked there is
     no telling a signed-in visitor from a guest, and guessing either way would
     flash the wrong page. */
  if (!hydrated || !ready) {
    return (
      <div className="container-lx py-section-sm">
        <ProductGridSkeleton count={3} />
      </div>
    );
  }

  /* The wishlist belongs to a customer, so a guest is asked to sign in rather
     than shown the list — while the shop asks that of them. The gate is held
     open for now, so a guest keeps a wishlist of their own in this browser
     and sees this page; see src/lib/access.ts. */
  if (REQUIRE_SIGN_IN && !signedIn) {
    return (
      <SignInRequired
        title={t.wishlist.signInRequired}
        text={t.wishlist.signInRequiredText}
        next="/wishlist"
      />
    );
  }

  if (products.length === 0) {
    return (
      <div className="container-lx">
        <EmptyState
          icon={<Heart className="h-6 w-6" aria-hidden />}
          title={t.wishlist.empty}
          text={t.wishlist.emptyText}
          action={
            <ButtonLink href={path("/shop")} variant="gold">
              {t.wishlist.shopNow}
            </ButtonLink>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-lx py-section-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-label text-[0.8125rem] uppercase tracking-wider2 text-ink-500">
          {products.length === 1
            ? t.wishlist.itemsOne
            : f(t.wishlist.itemsMany, { count: products.length })}
        </p>
        <Button
          variant="danger"
          size="sm"
          onClick={() => {
            if (window.confirm(t.wishlist.clearConfirm)) clearWishlist();
          }}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          {t.wishlist.clearAll}
        </Button>
      </div>

      <ul className="mt-8 divide-y divide-ink-100 border-y border-ink-100">
        {products.map((product) => {
          const stocked = isInStock(product);
          return (
            <li
              key={product.id}
              className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center"
            >
              <Link
                href={path(`/product/${product.slug}`)}
                className="relative h-40 w-32 shrink-0 overflow-hidden rounded-card bg-ink-50"
              >
                <Image
                  src={product.images[0]}
                  alt={pick(product.name, locale)}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  href={path(`/product/${product.slug}`)}
                  className="font-display text-[1.15rem] text-ink-900 transition-colors hover:text-gold-700"
                >
                  {pick(product.name, locale)}
                </Link>
                <p className="mt-1 font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-600">
                  {t.product.sku}: {product.sku}
                </p>
                <PriceDisplay
                  price={product.price}
                  salePrice={product.salePrice}
                  className="mt-2"
                />
                {!stocked && (
                  <span className="badge badge-ink mt-3">
                    {t.product.outOfStock}
                  </span>
                )}
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:w-44">
                <Button
                  variant="gold"
                  size="sm"
                  fullWidth
                  disabled={!stocked}
                  onClick={() => setMoving(product)}
                >
                  {t.wishlist.moveToCart}
                </Button>
                <ButtonLink
                  href={path(`/product/${product.slug}`)}
                  variant="outline"
                  size="sm"
                  fullWidth
                >
                  {t.product.viewDetails}
                </ButtonLink>
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  onClick={() => removeFromWishlist(product.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  {t.wishlist.remove}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {moving && (
        <MoveToCartModal product={moving} onClose={() => setMoving(null)} />
      )}
    </div>
  );
}

function MoveToCartModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { t, f, locale } = useI18n();
  const { addToCart, removeFromWishlist } = useStore();

  const [color, setColor] = useState<string | null>(
    product.colors[0]?.slug ?? null,
  );
  const [size, setSize] = useState<Size | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);

  const sizesInStock = availableSizes(product, color ?? undefined);
  const coloursInStock = availableColors(product, size ?? undefined).map(
    (c) => c.slug,
  );
  const stock = size && color ? variantStock(product, size, color) : 0;

  const submit = () => {
    if (!color) return setMessage(t.product.chooseColour);
    if (!size) return setMessage(t.product.chooseSize);

    const result = addToCart(product, size, color, quantity);
    if (result.ok) {
      removeFromWishlist(product.id);
      onClose();
      return;
    }
    if (result.reason === "max-reached") {
      setMessage(f(t.product.maxReached, { count: result.stock }));
    } else {
      setMessage(t.product.variantOutOfStock);
    }
  };

  return (
    <Modal open onClose={onClose} title={t.wishlist.chooseOptions} size="sm">
      <p className="body-sm">{t.wishlist.chooseOptionsText}</p>
      <p className="mt-4 font-display text-[1.1rem] text-ink-900">
        {pick(product.name, locale)}
      </p>

      <div className="mt-6 space-y-5">
        <ColorSelector
          colors={product.colors}
          value={color}
          available={coloursInStock}
          onChange={(slug) => {
            setColor(slug);
            setMessage(null);
          }}
        />
        <SizeSelector
          sizes={product.sizes}
          value={size}
          available={sizesInStock}
          onChange={(next) => {
            setSize(next);
            setQuantity(1);
            setMessage(null);
          }}
        />
        {stock > 0 && (
          <QuantitySelector
            value={quantity}
            max={Math.min(stock, 20)}
            onChange={setQuantity}
          />
        )}
      </div>

      {message && (
        <p role="alert" className="mt-4 text-[0.88rem] text-berry-600">
          {message}
        </p>
      )}

      <div className="mt-7 flex gap-3">
        <Button variant="gold" fullWidth onClick={submit}>
          {t.wishlist.moveToCart}
        </Button>
        <Button variant="outline" onClick={onClose}>
          {t.common.cancel}
        </Button>
      </div>
    </Modal>
  );
}
