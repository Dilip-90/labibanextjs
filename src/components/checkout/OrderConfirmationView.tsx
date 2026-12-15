"use client";

import { CheckCircle2, PackageSearch } from "lucide-react";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, LoadingState } from "@/components/ui/Primitives";
import { useI18n } from "@/i18n/LocaleProvider";
import { formatMoney } from "@/i18n/currency";
import {
  getOrderServerSnapshot,
  getOrderSnapshot,
  subscribeOrder,
} from "@/lib/services/orderStore";
import { getDeliveryMethod, getPaymentMethod } from "@/lib/services/orders";
import { formatDate } from "@/lib/utils";
import { pick } from "@/i18n/config";

export default function OrderConfirmationView({ orderId }: { orderId: string }) {
  const { t, locale, path } = useI18n();

  /*
   * The order is in the shop's database, so it is read from there rather than
   * from the page. The store starts the request on subscription and hands back
   * "loading" until the answer is in.
   */
  const entry = useSyncExternalStore(
    subscribeOrder(orderId),
    getOrderSnapshot(orderId),
    getOrderServerSnapshot,
  );

  const order = entry.order;

  if (entry.state === "loading") {
    return <LoadingState />;
  }

  if (!order) {
    return (
      <div className="container-lx">
        <EmptyState
          icon={<PackageSearch className="h-6 w-6" aria-hidden />}
          title={t.confirmation.notFound}
          text={t.confirmation.notFoundText}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink href={path("/shop")} variant="gold">
                {t.confirmation.continueShopping}
              </ButtonLink>
              <ButtonLink href={path("/")} variant="outline">
                {t.confirmation.backHome}
              </ButtonLink>
            </div>
          }
        />
      </div>
    );
  }

  const money = (amount: number) => formatMoney(amount, order.currency, locale);
  const deliveryMethod = getDeliveryMethod(order.deliveryMethod);
  const paymentMethod = getPaymentMethod(order.paymentMethod);

  return (
    <div className="container-lx py-section-sm">
      <div className="mx-auto max-w-3xl">
        {/* Confirmation header */}
        <div className="flex flex-col items-center text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-500">
            <CheckCircle2 className="h-8 w-8" aria-hidden />
          </span>
          <h1 className="heading-md mt-6">{t.confirmation.title}</h1>
          <p className="body-base mt-3 max-w-lg">{t.confirmation.text}</p>
        </div>

        {/* Order meta */}
        <dl className="mt-10 grid gap-4 border-y border-ink-100 py-6 sm:grid-cols-2">
          <div>
            <dt className="eyebrow mb-1.5">{t.confirmation.orderNumber}</dt>
            <dd className="font-label text-[1rem] text-ink-900" dir="ltr">
              {order.orderNumber}
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-1.5">{t.confirmation.orderDate}</dt>
            <dd className="text-[1rem] text-ink-900">
              {formatDate(order.placedAt, locale)}
            </dd>
          </div>
        </dl>

        {/* Customer and address */}
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <section>
            <h2 className="eyebrow mb-3">{t.confirmation.customer}</h2>
            <p className="text-[1rem] text-ink-800">
              {order.customer.firstName} {order.customer.lastName}
            </p>
            <p className="body-sm mt-1" dir="ltr">
              {order.customer.email}
            </p>
            <p className="body-sm" dir="ltr">
              {order.customer.phone}
            </p>
          </section>

          <section>
            <h2 className="eyebrow mb-3">{t.confirmation.shippingTo}</h2>
            <address className="body-sm not-italic">
              {order.address.address}
              {order.address.apartment && <>, {order.address.apartment}</>}
              <br />
              {order.address.city}, {order.address.state}
              <br />
              {order.address.country} — {order.address.postalCode}
            </address>
          </section>

          <section>
            <h2 className="eyebrow mb-3">{t.confirmation.deliveryMethod}</h2>
            <p className="text-[1rem] text-ink-800">
              {pick(deliveryMethod.name, locale)}
            </p>
            <p className="body-sm mt-1">{pick(deliveryMethod.description, locale)}</p>
          </section>

          <section>
            <h2 className="eyebrow mb-3">{t.confirmation.paymentMethod}</h2>
            <p className="text-[1rem] text-ink-800">
              {pick(paymentMethod.name, locale)}
            </p>
            <p className="body-sm mt-1">{pick(paymentMethod.description, locale)}</p>
          </section>
        </div>

        {/* Items */}
        <section className="mt-10">
          <h2 className="eyebrow mb-4">{t.confirmation.items}</h2>
          <ul className="divide-y divide-ink-100 border-y border-ink-100">
            {order.items.map((item) => (
              <li key={item.key} className="flex gap-4 py-4">
                <span className="relative h-24 w-20 shrink-0 overflow-hidden rounded-card bg-ink-50">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[1.05rem] text-ink-900">
                    {pick(item.name, locale)}
                  </span>
                  <span className="mt-1 block font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-600">
                    {t.product.sku}: {item.sku}
                  </span>
                  <span className="mt-1 block text-[0.9rem] text-ink-600">
                    {t.product.size} {item.size} · {pick(item.colorName, locale)} ·{" "}
                    {t.product.quantity} {item.quantity}
                  </span>
                </span>
                <span className="shrink-0 text-end font-label text-[1rem] text-ink-900">
                  {money(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Totals */}
        <section className="mt-8">
          <h2 className="eyebrow mb-4">{t.confirmation.summary}</h2>
          <dl className="space-y-3 text-[1rem]">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t.cart.subtotal}</dt>
              <dd className="text-ink-900">{money(order.totals.subtotal)}</dd>
            </div>
            {order.totals.productDiscount > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">{t.cart.productDiscount}</dt>
                <dd className="text-emerald-500">
                  − {money(order.totals.productDiscount)}
                </dd>
              </div>
            )}
            {order.totals.couponDiscount > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">
                  {t.cart.couponDiscount}
                  {order.couponCode && ` (${order.couponCode})`}
                </dt>
                <dd className="text-emerald-500">
                  − {money(order.totals.couponDiscount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t.cart.shipping}</dt>
              <dd className="text-ink-900">
                {order.totals.shipping === 0
                  ? t.cart.freeShipping
                  : money(order.totals.shipping)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-ink-100 pt-3">
              <dt className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
                {t.cart.total}
              </dt>
              <dd className="font-label text-[1.25rem] text-ink-900">
                {money(order.totals.total)}
              </dd>
            </div>
          </dl>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={path("/shop")} variant="gold" size="lg">
            {t.confirmation.continueShopping}
          </ButtonLink>
          <ButtonLink href={path("/")} variant="outline" size="lg">
            {t.confirmation.backHome}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
