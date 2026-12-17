"use client";

import { Check, Heart, Scale, ShieldCheck, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  Breadcrumb,
  PriceDisplay,
  ProductRating,
  QuantitySelector,
} from "@/components/ui/Primitives";
import ProductImageGallery from "@/components/product/ProductImageGallery";
import { ColorSelector, SizeSelector } from "@/components/product/Selectors";
import ProductTabs from "@/components/product/ProductTabs";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import {
  availableColors,
  availableSizes,
  discountPercent,
  getCategoryBySlug,
  getSubcategory,
  isInStock,
  variantStock,
} from "@/lib/services/products";
import { FREE_SHIPPING_THRESHOLD, deliveryMethods } from "@/lib/services/orders";
import type { Product, Size } from "@/types";
import { REQUIRE_SIGN_IN } from "@/lib/access";
import { returnToQuery } from "@/lib/returnTo";
import { cn } from "@/lib/utils";
import { pick } from "@/i18n/config";

export default function ProductDetail({ product }: { product: Product }) {
  const { t, f, locale, path, money } = useI18n();
  const {
    addToCart,
    isWished,
    toggleWishlist,
    recordView,
    hydrated,
    isCompared,
    toggleCompare,
    compareFull,
    maxCompare,
  } = useStore();
  const router = useRouter();
  const { ready, signedIn } = useAuth();

  const [color, setColor] = useState<string | null>(
    product.colors[0]?.slug ?? null,
  );
  const [size, setSize] = useState<Size | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  // Set only when a thumbnail is clicked; cleared when the colour changes so
  // the gallery falls back to the frame photographed in that colour.
  const [pickedImage, setPickedImage] = useState<number | null>(null);

  useEffect(() => {
    recordView(product.id);
  }, [product.id, recordView]);

  const colourImageIndex =
    product.colors.find((c) => c.slug === color)?.imageIndex ?? 0;
  const imageIndex = Math.min(
    pickedImage ?? colourImageIndex,
    product.images.length - 1,
  );

  const sizesInStock = useMemo(
    () => availableSizes(product, color ?? undefined),
    [product, color],
  );
  const coloursInStock = useMemo(
    () => availableColors(product, size ?? undefined).map((c) => c.slug),
    [product, size],
  );

  const stock = size && color ? variantStock(product, size, color) : 0;
  const inStock = isInStock(product);
  const discount = discountPercent(product);
  const wished = hydrated && isWished(product.id);
  const compared = hydrated && isCompared(product.id);
  const mayCompare = !REQUIRE_SIGN_IN || signedIn;
  const compareFilled = hydrated && mayCompare && !compared && compareFull;

  /* The same gate the card keeps, held open the same way: with it on,
     comparing belongs to an account and a guest is brought back to this page
     once signed in. See src/lib/access.ts. */
  const onCompare = () => {
    if (REQUIRE_SIGN_IN) {
      if (!ready) return;
      if (!signedIn) {
        router.push(path(`/login${returnToQuery(window.location.pathname)}`));
        return;
      }
    }
    toggleCompare(product.id);
  };

  const category = getCategoryBySlug(product.categorySlug);
  const subcategory = getSubcategory(
    product.categorySlug,
    product.subcategorySlug,
  );

  const validate = (): boolean => {
    if (!color) {
      setMessage(t.product.chooseColour);
      return false;
    }
    if (!size) {
      setMessage(t.product.chooseSize);
      return false;
    }
    if (stock <= 0) {
      setMessage(t.product.variantOutOfStock);
      return false;
    }
    return true;
  };

  const add = (): boolean => {
    if (!validate()) return false;
    const result = addToCart(product, size as Size, color as string, quantity);
    if (result.ok) {
      setMessage(null);
      setAdded(true);
      window.setTimeout(() => setAdded(false), 2200);
      return true;
    }
    if (result.reason === "max-reached") {
      setMessage(f(t.product.maxReached, { count: result.stock }));
    } else if (result.reason === "out-of-stock") {
      setMessage(t.product.variantOutOfStock);
    } else {
      setMessage(t.product.chooseColour);
    }
    return false;
  };

  const buyNow = () => {
    if (add()) router.push(path("/checkout"));
  };

  return (
    <div className="container-lx py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: t.common.home, to: "/" },
          { label: t.nav.shop, to: "/shop" },
          ...(category
            ? [
                {
                  label: pick(category.name, locale),
                  to: `/category/${category.slug}`,
                },
              ]
            : []),
          ...(subcategory && category
            ? [
                {
                  label: pick(subcategory.name, locale),
                  to: `/category/${category.slug}/${subcategory.slug}`,
                },
              ]
            : []),
          { label: pick(product.name, locale) },
        ]}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <ProductImageGallery
          images={product.images}
          alt={pick(product.name, locale)}
          index={imageIndex}
          onIndexChange={setPickedImage}
        />

        <div className="flex flex-col">
          <h1 className="heading-md">{pick(product.name, locale)}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ProductRating rating={product.rating} count={product.reviewCount} />
            <span className="font-label text-[0.8rem] uppercase tracking-wider2 text-ink-500">
              {t.product.sku}: {product.sku}
            </span>
          </div>

          <PriceDisplay
            price={product.price}
            salePrice={product.salePrice}
            size="lg"
            showBadge
            className="mt-5"
          />

          <p className="body-base mt-5">{pick(product.shortDescription, locale)}</p>

          {/* Stock state */}
          <div className="mt-5">
            {!inStock ? (
              <span className="badge badge-ink">{t.product.outOfStock}</span>
            ) : size && color ? (
              stock > 0 ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 font-label text-[0.8125rem]",
                    stock <= 5 ? "text-berry-600" : "text-emerald-500",
                  )}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden />
                  {stock <= 5
                    ? f(t.product.lowStock, { count: stock })
                    : t.product.inStock}
                </span>
              ) : (
                <span className="font-label text-[0.8125rem] text-berry-600">
                  {t.product.variantOutOfStock}
                </span>
              )
            ) : (
              <span className="inline-flex items-center gap-1.5 font-label text-[0.8125rem] text-emerald-500">
                <Check className="h-3.5 w-3.5" aria-hidden />
                {t.product.inStock}
              </span>
            )}
          </div>

          <div className="mt-7 space-y-6">
            <ColorSelector
              colors={product.colors}
              value={color}
              available={coloursInStock}
              onChange={(slug) => {
                setColor(slug);
                setPickedImage(null);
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

            <div className="flex flex-wrap items-center gap-4">
              <span className="font-label text-[0.8rem] uppercase tracking-wider2 text-ink-600">
                {t.product.quantity}
              </span>
              <QuantitySelector
                value={quantity}
                max={Math.max(1, Math.min(stock || 20, 20))}
                onChange={setQuantity}
              />
            </div>
          </div>

          {message && (
            <p role="alert" className="mt-5 text-[0.9rem] text-berry-600">
              {message}
            </p>
          )}

          {added && (
            <p role="status" className="mt-5 text-[0.9rem] text-emerald-500">
              {t.product.added}
            </p>
          )}

          <div className="mt-7 flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                variant="gold"
                size="lg"
                fullWidth
                onClick={add}
                disabled={!inStock}
              >
                {t.product.addToCart}
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={wished}
                className="sm:w-auto sm:px-5"
              >
                <Heart
                  className={cn("h-4 w-4", wished && "fill-berry-500 text-berry-500")}
                  aria-hidden
                />
                <span className="sm:hidden">
                  {wished ? t.product.inWishlist : t.product.addToWishlist}
                </span>
                <span className="sr-only hidden sm:inline">
                  {wished ? t.product.inWishlist : t.product.addToWishlist}
                </span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={onCompare}
                aria-pressed={compared}
                disabled={compareFilled}
                title={
                  compareFilled
                    ? f(t.product.compareFull, { count: maxCompare })
                    : undefined
                }
                className="sm:w-auto sm:px-5"
              >
                <Scale
                  className={cn("h-4 w-4", compared && "text-gold-700")}
                  aria-hidden
                />
                <span className="sm:hidden">
                  {compared ? t.product.removeFromCompare : t.product.addToCompare}
                </span>
                <span className="sr-only hidden sm:inline">
                  {compared ? t.product.removeFromCompare : t.product.addToCompare}
                </span>
              </Button>
            </div>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={buyNow}
              disabled={!inStock}
            >
              {t.product.buyNow}
            </Button>
          </div>

          {/* Service notes */}
          <ul className="mt-8 space-y-3 border-t border-ink-100 pt-6">
            <li className="flex items-start gap-3 text-[0.9rem] text-ink-600">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" aria-hidden />
              <span>
                {pick(deliveryMethods[0].description, locale)} ·{" "}
                {f(t.cart.freeShippingNote, {
                  amount: money(FREE_SHIPPING_THRESHOLD),
                })}
              </span>
            </li>
            <li className="flex items-start gap-3 text-[0.9rem] text-ink-600">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-gold-500"
                aria-hidden
              />
              <span>{t.product.returnsText}</span>
            </li>
          </ul>

          {discount && (
            <p className="mt-4 font-label text-[0.81rem] text-berry-600">
              {f(t.product.save, { percent: discount })}
            </p>
          )}
        </div>
      </div>

      <ProductTabs product={product} />
    </div>
  );
}
