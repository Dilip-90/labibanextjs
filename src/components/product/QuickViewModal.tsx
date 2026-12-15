"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  PriceDisplay,
  ProductRating,
  QuantitySelector,
} from "@/components/ui/Primitives";
import { ColorSelector, SizeSelector } from "@/components/product/Selectors";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import {
  availableColors,
  availableSizes,
  variantStock,
} from "@/lib/services/products";
import type { Product, Size } from "@/types";
import { pick } from "@/i18n/config";

export default function QuickViewModal({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const { locale } = useI18n();

  // The body unmounts with the modal, so its selections reset each time.
  return (
    <Modal open={open} onClose={onClose} title={pick(product.name, locale)} size="lg">
      <QuickViewBody product={product} onClose={onClose} />
    </Modal>
  );
}

function QuickViewBody({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { t, f, locale, path } = useI18n();
  const { addToCart } = useStore();

  const [size, setSize] = useState<Size | null>(null);
  const [color, setColor] = useState<string | null>(
    product.colors[0]?.slug ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);

  const sizesInStock = useMemo(
    () => availableSizes(product, color ?? undefined),
    [product, color],
  );
  const coloursInStock = useMemo(
    () => availableColors(product, size ?? undefined).map((c) => c.slug),
    [product, size],
  );

  const stock = size && color ? variantStock(product, size, color) : 0;
  const activeColor = product.colors.find((c) => c.slug === color);
  const image =
    product.images[activeColor?.imageIndex ?? 0] ?? product.images[0];

  const submit = () => {
    if (!color) return setMessage(t.product.chooseColour);
    if (!size) return setMessage(t.product.chooseSize);

    const result = addToCart(product, size, color, quantity);
    if (result.ok) {
      onClose();
      return;
    }
    if (result.reason === "max-reached") {
      setMessage(f(t.product.maxReached, { count: result.stock }));
    } else if (result.reason === "out-of-stock") {
      setMessage(t.product.variantOutOfStock);
    } else {
      setMessage(t.product.chooseColour);
    }
  };

  return (
    <div className="grid gap-7 sm:grid-cols-2">
      <Link
        href={path(`/product/${product.slug}`)}
        className="relative block aspect-[4/5] w-full overflow-hidden rounded-card bg-ink-50"
      >
        <Image
          src={image}
          alt={pick(product.name, locale)}
          fill
          sizes="(min-width: 640px) 320px, 90vw"
          className="object-cover"
        />
      </Link>

      <div className="flex flex-col">
        <h3 className="heading-sm">{pick(product.name, locale)}</h3>

        <div className="mt-2">
          <ProductRating rating={product.rating} count={product.reviewCount} />
        </div>

        <PriceDisplay
          price={product.price}
          salePrice={product.salePrice}
          size="lg"
          showBadge
          className="mt-4"
        />

        <p className="body-sm mt-4">{pick(product.shortDescription, locale)}</p>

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

          {size && color && stock > 0 && (
            <div className="flex items-center gap-4">
              <QuantitySelector
                value={quantity}
                max={Math.min(stock, 20)}
                onChange={setQuantity}
              />
              {stock <= 5 && (
                <span className="font-label text-[0.8rem] text-berry-500">
                  {f(t.product.lowStock, { count: stock })}
                </span>
              )}
            </div>
          )}
        </div>

        {message && (
          <p role="alert" className="mt-4 text-[0.88rem] text-berry-600">
            {message}
          </p>
        )}

        <div className="mt-auto flex flex-col gap-2 pt-7">
          <Button variant="gold" fullWidth onClick={submit}>
            {t.product.addToCart}
          </Button>
          <ButtonLink
            href={path(`/product/${product.slug}`)}
            variant="outline"
            fullWidth
          >
            {t.product.viewDetails}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
