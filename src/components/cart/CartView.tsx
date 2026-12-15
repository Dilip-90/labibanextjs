"use client";

import { ShoppingBag, Tag, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import {
  EmptyState,
  ProductGridSkeleton,
  QuantitySelector,
} from "@/components/ui/Primitives";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import {
  FREE_SHIPPING_THRESHOLD,
  calculateTotals,
  validateCoupon,
} from "@/lib/services/orders";
import { pick } from "@/i18n/config";

export default function CartView() {
  const { t, f, locale, path, money } = useI18n();
  const {
    items,
    itemCount,
    hydrated,
    removeItem,
    setQuantity,
    clearCart,
    coupon,
    setCoupon,
  } = useStore();

  const [code, setCode] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <div className="container-lx py-section-sm">
        <ProductGridSkeleton count={3} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-lx">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden />}
          title={t.cart.empty}
          text={t.cart.emptyText}
          action={
            <ButtonLink href={path("/shop")} variant="gold">
              {t.cart.continueShopping}
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const totals = calculateTotals(items, {
    deliveryMethod: "standard",
    couponCode: coupon?.code,
  });

  const applyCoupon = () => {
    const check = validateCoupon(code, totals.subtotal - totals.productDiscount);
    if (check.ok) {
      setCoupon(check.coupon);
      setCouponError(null);
      setCode("");
      return;
    }
    setCoupon(null);
    setCouponError(
      check.reason === "minimum"
        ? f(t.cart.couponMinimum, { amount: money(check.minSubtotal) })
        : t.cart.couponInvalid,
    );
  };

  return (
    <div className="container-lx py-section-sm">
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
        {/* Lines */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4">
            <p className="font-label text-[0.8125rem] uppercase tracking-wider2 text-ink-500">
              {itemCount === 1
                ? t.cart.itemsOne
                : f(t.cart.itemsMany, { count: itemCount })}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (window.confirm(t.cart.clearCartConfirm)) clearCart();
              }}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              {t.cart.clearCart}
            </Button>
          </div>

          <ul className="divide-y divide-ink-100">
            {items.map((item) => (
              <li key={item.key} className="flex gap-4 py-6 sm:gap-6">
                <Link
                  href={path(`/product/${item.slug}`)}
                  className="relative h-32 w-24 shrink-0 overflow-hidden rounded-card bg-ink-50 sm:h-40 sm:w-32"
                >
                  <Image
                    src={item.image}
                    alt={pick(item.name, locale)}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={path(`/product/${item.slug}`)}
                        className="font-display text-[1.1rem] leading-snug text-ink-900 transition-colors hover:text-gold-700"
                      >
                        {pick(item.name, locale)}
                      </Link>
                      <p className="mt-1.5 font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-600">
                        {t.product.sku}: {item.sku}
                      </p>
                      <p className="mt-1 flex items-center gap-2 text-[0.9rem] text-ink-600">
                        <span
                          aria-hidden
                          className="inline-block h-3 w-3 rounded-full ring-1 ring-ink-100"
                          style={{ background: item.colorHex }}
                        />
                        {pick(item.colorName, locale)} · {t.product.size} {item.size}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={t.cart.removeItem}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xs text-ink-500 transition-colors hover:bg-berry-50 hover:text-berry-600 sm:h-10 sm:w-10"
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-4">
                    <div>
                      <p className="mb-2 font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-600">
                        {t.cart.quantity}
                      </p>
                      <QuantitySelector
                        value={item.quantity}
                        max={Math.min(item.maxStock, 20)}
                        onChange={(next) => setQuantity(item.key, next)}
                        size="sm"
                      />
                    </div>

                    <div className="text-end">
                      <p className="font-label text-[0.81rem] text-ink-500">
                        {money(item.price)} × {item.quantity}
                      </p>
                      <p className="mt-1 font-label text-[1.05rem] text-ink-900">
                        {money(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <ButtonLink href={path("/shop")} variant="outline" size="sm">
              {t.cart.continueShopping}
            </ButtonLink>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6">
            <h2 className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.cart.orderSummary}
            </h2>

            {/* Coupon */}
            <div className="mt-5 border-b border-ink-100 pb-5">
              <label className="block">
                <span className="mb-2 flex items-center gap-2 font-label text-[0.8rem] uppercase tracking-wider2 text-ink-600">
                  <Tag className="h-3.5 w-3.5" aria-hidden />
                  {t.cart.coupon}
                </span>
                <span className="flex gap-2">
                  <input
                    type="text"
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value);
                      setCouponError(null);
                    }}
                    placeholder={t.cart.couponPlaceholder}
                    className="field h-11 flex-1 uppercase"
                  />
                  <Button variant="primary" onClick={applyCoupon} disabled={!code.trim()}>
                    {t.cart.apply}
                  </Button>
                </span>
              </label>

              {couponError && (
                <p role="alert" className="mt-2 text-[0.86rem] text-berry-600">
                  {couponError}
                </p>
              )}

              {coupon && (
                <div className="mt-3 flex items-center justify-between gap-3 bg-emerald-50 px-3 py-2">
                  <span className="text-[0.88rem] text-emerald-600">
                    {f(t.cart.couponApplied, { code: coupon.code })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCoupon(null)}
                    className="text-[0.8125rem] text-ink-500 underline transition-colors hover:text-berry-500"
                  >
                    {t.cart.removeCoupon}
                  </button>
                </div>
              )}
            </div>

            <dl className="mt-5 space-y-3 text-[0.95rem]">
              <Row label={t.cart.subtotal} value={money(totals.subtotal)} />
              {totals.productDiscount > 0 && (
                <Row
                  label={t.cart.productDiscount}
                  value={`− ${money(totals.productDiscount)}`}
                  accent
                />
              )}
              {totals.couponDiscount > 0 && (
                <Row
                  label={t.cart.couponDiscount}
                  value={`− ${money(totals.couponDiscount)}`}
                  accent
                />
              )}
              <Row
                label={t.cart.shipping}
                value={
                  totals.shipping === 0
                    ? t.cart.freeShipping
                    : money(totals.shipping)
                }
              />
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-ink-100 pt-5">
              <span className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
                {t.cart.total}
              </span>
              <span className="font-label text-[1.3rem] text-ink-900">
                {money(totals.total)}
              </span>
            </div>

            {totals.shipping > 0 && (
              <p className="body-sm mt-3 text-[0.8125rem]">
                {f(t.cart.freeShippingNote, {
                  amount: money(FREE_SHIPPING_THRESHOLD),
                })}
              </p>
            )}

            <ButtonLink
              href={path("/checkout")}
              variant="gold"
              size="lg"
              fullWidth
              className="mt-6"
            >
              {t.cart.checkout}
            </ButtonLink>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink-500">{label}</dt>
      <dd className={accent ? "text-emerald-500" : "text-ink-900"}>{value}</dd>
    </div>
  );
}
