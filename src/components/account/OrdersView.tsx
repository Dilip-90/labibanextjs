"use client";

import { Package, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Primitives";
import { useAuth } from "@/context/AuthProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { convert, formatMoney } from "@/i18n/currency";
import {
  ORDER_STAGES,
  getDeliveryMethod,
  getPaymentMethod,
  orderItemCount,
  orderStageIndex,
  orderStatus,
} from "@/lib/services/orders";
import {
  getMyOrdersServerSnapshot,
  getMyOrdersSnapshot,
  subscribeMyOrders,
} from "@/lib/services/orderStore";
import { cn, formatDate } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Order, OrderStatus } from "@/types";
import { pick } from "@/i18n/config";

/*
 * Order history. Orders are read from the store and filtered to the signed-in
 * account; the stage each one has reached is worked out from how long ago it
 * was placed, which is why nothing here renders before hydration.
 */

/**
 * The signed-in account's orders, from the shop. The server decides which
 * orders belong to the session, so nothing is filtered by email here.
 */
export function useAccountOrders(): Order[] {
  const { account } = useAuth();
  const orders = useSyncExternalStore(
    subscribeMyOrders,
    getMyOrdersSnapshot,
    getMyOrdersServerSnapshot,
  );

  return account ? orders : [];
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n();

  const label: Record<OrderStatus, string> = {
    placed: t.orders.statusPlaced,
    confirmed: t.orders.statusConfirmed,
    packed: t.orders.statusPacked,
    shipped: t.orders.statusShipped,
    delivered: t.orders.statusDelivered,
    cancelled: t.orders.statusCancelled,
  };

  return (
    <span
      className={cn(
        "badge",
        status === "delivered" && "badge-emerald",
        status === "cancelled" && "badge-berry",
        status !== "delivered" && status !== "cancelled" && "badge-gold",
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
    cancelled: t.orders.statusCancelled,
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
            title={pick(item.name, locale)}
          >
            <Image src={item.image} alt={pick(item.name, locale)} fill sizes="52px" className="object-cover" />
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
            <dd className="text-ink-700">{pick(getDeliveryMethod(order.deliveryMethod).name, locale)}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-ink-500">{t.orders.paymentMethod}:</dt>
            <dd className="text-ink-700">{pick(getPaymentMethod(order.paymentMethod).name, locale)}</dd>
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

/*
 * What a search term is matched against: the order number and the total, both
 * as the figure held and as the figure shown. Spaces, commas and the currency
 * symbol are stripped from both sides, so "3,980", "3980" and "SAR 3980" all
 * find the same order.
 */
function searchKeys(order: Order, locale: Locale): string[] {
  return [
    order.orderNumber,
    String(order.totals.total),
    String(convert(order.totals.total)),
    formatMoney(order.totals.total, order.currency, locale),
  ];
}

function normalise(value: string): string {
  return value.toLowerCase().replace(/[\s,]/g, "");
}

function matchesQuery(order: Order, query: string, locale: Locale): boolean {
  const needle = normalise(query);
  if (!needle) return true;
  return searchKeys(order, locale).some((key) => normalise(key).includes(needle));
}

/**
 * Type-ahead over the account's own orders. The list below narrows as the
 * visitor types; the suggestions are a shortcut to one order rather than a
 * second way of searching, so choosing one pins the list to that order.
 */
function OrderSearch({
  orders,
  query,
  onQueryChange,
}: {
  orders: Order[];
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const { t, locale } = useI18n();
  const listId = useId();
  const wrapper = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const suggestions = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    return orders.filter((order) => matchesQuery(order, trimmed, locale)).slice(0, 6);
  }, [orders, query, locale]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const choose = (order: Order) => {
    onQueryChange(order.orderNumber);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }

    if (!suggestions.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index + 1) % suggestions.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
      return;
    }

    if (event.key === "Enter" && open && active >= 0) {
      event.preventDefault();
      choose(suggestions[active]);
    }
  };

  const showList = open && suggestions.length > 0;

  return (
    <div className="relative w-full sm:w-[20rem]" ref={wrapper}>
      <div className="relative">
        <Search
          className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label={t.orders.searchLabel}
          placeholder={t.orders.searchPlaceholder}
          autoComplete="off"
          onChange={(event) => {
            onQueryChange(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-11 w-full rounded-full border border-ink-200 bg-white ps-10 pe-10 text-[0.95rem] text-ink-800 transition-colors placeholder:text-ink-400 focus:border-gold-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              onQueryChange("");
              setOpen(false);
              setActive(-1);
            }}
            aria-label={t.orders.searchClear}
            className="absolute end-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink-500 transition-colors hover:bg-ink-50 hover:text-ink-900"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label={t.orders.searchLabel}
          className="absolute inset-x-0 top-[calc(100%+0.4rem)] z-30 overflow-hidden rounded-card border border-ink-100 bg-white py-1 shadow-lift"
        >
          {suggestions.map((order, index) => (
            <li key={order.id} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={index === active}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(order)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start transition-colors",
                  index === active ? "bg-gold-50" : "bg-white",
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate font-label text-[0.85rem] font-semibold text-ink-900">
                    {order.orderNumber}
                  </span>
                  <span className="block text-[0.8rem] text-ink-500">
                    {formatDate(order.placedAt, locale)}
                  </span>
                </span>
                <span className="shrink-0 font-label text-[0.9rem] font-semibold text-ink-900">
                  {formatMoney(order.totals.total, order.currency, locale)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function OrdersView() {
  const { t, f, locale, path } = useI18n();
  const orders = useAccountOrders();
  const [query, setQuery] = useState("");

  const shown = useMemo(
    () => orders.filter((order) => matchesQuery(order, query, locale)),
    [orders, query, locale],
  );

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
      {/* Heading on the leading edge, search on the trailing one; they stack
          on a phone, where a 320px field beside a heading would leave neither
          enough room. */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="heading-md">{t.orders.title}</h1>
        <OrderSearch orders={orders} query={query} onQueryChange={setQuery} />
      </div>

      <p className="body-base mt-3">{t.orders.text}</p>

      {shown.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden />}
          title={t.orders.searchNone}
          text={f(t.orders.searchNoneText, { query: query.trim() })}
          action={
            <Button variant="outline" onClick={() => setQuery("")}>
              {t.orders.searchClear}
            </Button>
          }
        />
      ) : (
        <div className="mt-8 space-y-5">
          {shown.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </section>
  );
}
