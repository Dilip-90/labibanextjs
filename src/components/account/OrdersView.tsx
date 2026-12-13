"use client";

import { Package } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Primitives";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { formatMoney } from "@/i18n/currency";
import {
  ORDER_STAGES,
  getDeliveryMethod,
  getPaymentMethod,
  orderItemCount,
  orderStageIndex,
  orderStatus,
} from "@/lib/services/orders";
import { cn, formatDate } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

/*
 * Order history. Orders are read from the store and filtered to the signed-in
 * account; the stage each one has reached is worked out from how long ago it
 * was placed, which is why nothing here renders before hydration.
 */

export function useAccountOrders(): Order[] {
  const { account } = useAuth();
  const { orders } = useStore();
  if (!account) return [];
  const email = account.email.toLowerCase();
  return orders
    .filter((o) => (o.accountEmail ?? "").toLowerCase() === email)
    .sort((a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt));
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n();

  const label: Record<OrderStatus, string> = {
    placed: t.orders.statusPlaced,
    confirmed: t.orders.statusConfirmed,
    packed: t.orders.statusPacked,
    shipped: t.orders.statusShipped,
    delivered: t.orders.statusDelivered,
  };

  return (
    <span
      className={cn(
        "badge",
        status === "delivered" ? "badge-emerald" : "badge-gold",
      )}
    >
      {label[status]}
    </span>
  );
}

/** Five dots joined by a rule, filled up to the stage reached. */
function StatusTrack({ status }: { status: OrderStatus }) {
  const { t } = useI18n();
  const reached = orderStageIndex(status);

  const label: Record<OrderStatus, string> = {
    placed: t.orders.statusPlaced,
    confirmed: t.orders.statusConfirmed,
    packed: t.orders.statusPacked,
    shipped: t.orders.statusShipped,
    delivered: t.orders.statusDelivered,
  };

  return (
    <ol className="mt-5 flex items-start gap-1">
      {ORDER_STAGES.map((stage, index) => {
        const done = index <= reached;
        return (
          <li key={stage} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div className="flex w-full items-center">
              <span
                className={cn("h-px flex-1", index === 0 ? "bg-transparent" : done ? "bg-gold-400" : "bg-ink-100")}
                aria-hidden
              />
              <span
                className={cn(
                  "h-2.5 w-2.5 shrink-0 rounded-full",
                  done ? "bg-gold-500" : "bg-ink-100",
                )}
                aria-hidden
              />
              <span
                className={cn(
                  "h-px flex-1",
                  index === ORDER_STAGES.length - 1
                    ? "bg-transparent"
                    : index < reached
                      ? "bg-gold-400"
                      : "bg-ink-100",
                )}
                aria-hidden
              />
            </div>
            <span
              className={cn(
                "text-center text-[0.78rem] font-medium leading-tight sm:text-[0.82rem]",
                done ? "text-ink-700" : "text-ink-400",
              )}
            >
              {label[stage]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderCard({ order, compact = false }: { order: Order; compact?: boolean }) {
  const { t, f, locale, path } = useI18n();
  const status = orderStatus(order);
  const money = (amount: number) => formatMoney(amount, order.currency, locale);

  return (
    <article className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-600">
            {t.orders.orderNumber}
          </p>
          <p className="mt-1 font-label text-[1rem] text-ink-900" dir="ltr">
            {order.orderNumber}
          </p>
          <p className="body-sm mt-1">
            {t.orders.placedOn} {formatDate(order.placedAt, locale)}
          </p>
        </div>

        <div className="text-end">
          <OrderStatusBadge status={status} />
          <p className="mt-2 font-label text-[1rem] text-ink-900">{money(order.totals.total)}</p>
          <p className="body-sm">{f(t.orders.itemsCount, { count: orderItemCount(order) })}</p>
        </div>
      </div>

      {/* Item thumbnails */}
      <ul className="mt-5 flex flex-wrap gap-2">
        {order.items.slice(0, compact ? 4 : 8).map((item) => (
          <li
            key={item.key}
            className="relative h-16 w-[3.25rem] shrink-0 overflow-hidden rounded-card bg-ink-50"
            title={item.name[locale]}
          >
            <Image src={item.image} alt={item.name[locale]} fill sizes="52px" className="object-cover" />
          </li>
        ))}
        {order.items.length > (compact ? 4 : 8) && (
          <li className="grid h-16 w-[3.25rem] shrink-0 place-items-center bg-ink-50 font-label text-[0.81rem] text-ink-500">
            +{order.items.length - (compact ? 4 : 8)}
          </li>
        )}
      </ul>

      {!compact && <StatusTrack status={status} />}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-ink-100 pt-4">
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-[0.86rem]">
          <div className="flex gap-2">
            <dt className="text-ink-500">{t.orders.deliveryMethod}:</dt>
            <dd className="text-ink-700">{getDeliveryMethod(order.deliveryMethod).name[locale]}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-ink-500">{t.orders.paymentMethod}:</dt>
            <dd className="text-ink-700">{getPaymentMethod(order.paymentMethod).name[locale]}</dd>
          </div>
        </dl>

        <ButtonLink
          href={path(`/order-confirmation/${order.orderNumber}`)}
          variant="outline"
          size="sm"
        >
          {t.orders.viewDetails}
        </ButtonLink>
      </div>
    </article>
  );
}

export default function OrdersView() {
  const { t, path } = useI18n();
  const orders = useAccountOrders();

  if (orders.length === 0) {
    return (
      <section>
        <h1 className="heading-md">{t.orders.title}</h1>
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden />}
          title={t.orders.empty}
          text={t.orders.emptyText}
          action={
            <ButtonLink href={path("/shop")} variant="primary">
              {t.account.startShopping}
            </ButtonLink>
          }
        />
      </section>
    );
  }

  return (
    <section>
      <h1 className="heading-md">{t.orders.title}</h1>
      <p className="body-base mt-3">{t.orders.text}</p>

      <div className="mt-8 space-y-5">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </section>
  );
}
