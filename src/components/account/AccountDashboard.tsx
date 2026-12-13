"use client";

import { Heart, MapPin, Package } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { defaultAddress } from "@/lib/services/accounts";
import { formatDate } from "@/lib/utils";
import { OrderCard, useAccountOrders } from "./OrdersView";

/** Landing page of the account area: a summary and the three most recent orders. */
export default function AccountDashboard() {
  const { t, f, path, locale } = useI18n();
  const { account } = useAuth();
  const { wishlistCount } = useStore();
  const orders = useAccountOrders();

  if (!account) return null;

  const address = defaultAddress(account);
  const recent = orders.slice(0, 3);

  const stats = [
    { label: t.account.statOrders, value: orders.length, icon: Package, to: "/account/orders" },
    { label: t.account.statWishlist, value: wishlistCount, icon: Heart, to: "/wishlist" },
    {
      label: t.account.statAddresses,
      value: account.addresses.length,
      icon: MapPin,
      to: "/account/profile",
    },
  ];

  return (
    <section>
      <h1 className="heading-md">{f(t.account.greeting, { name: account.firstName })}</h1>
      <p className="body-base mt-3">{t.account.text}</p>
      <p className="body-sm mt-1">
        {f(t.account.memberSince, { date: formatDate(account.createdAt, locale) })}
      </p>

      {/* Summary tiles */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={path(stat.to)}
              className="border border-ink-100 bg-white p-5 transition-colors hover:border-gold-300 hover:bg-gold-50/40"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-50 text-gold-600">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <p className="mt-4 font-display text-[1.75rem] font-light leading-none text-ink-900 tabular-nums">
                {stat.value}
              </p>
              <p className="mt-2 font-label text-[0.68rem] uppercase tracking-wider2 text-ink-500">
                {stat.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Default address */}
      <div className="mt-10 border border-ink-100 bg-white p-5 sm:p-6">
        <p className="eyebrow mb-4">{t.account.defaultAddressTitle}</p>
        {address ? (
          <address className="not-italic text-[0.9rem] leading-relaxed text-ink-700">
            <span className="block font-label text-[0.8rem] text-ink-900">{address.fullName}</span>
            <span className="block">{address.address}</span>
            {address.apartment && <span className="block">{address.apartment}</span>}
            <span className="block">
              {address.city}, {address.state} {address.postalCode}
            </span>
            <span className="block">{address.country}</span>
            <span className="mt-1 block text-ink-500" dir="ltr">
              {address.phone}
            </span>
          </address>
        ) : (
          <>
            <p className="body-sm">{t.account.noDefaultAddress}</p>
            <div className="mt-4">
              <ButtonLink href={path("/account/profile")} variant="outline" size="sm">
                {t.account.addAddress}
              </ButtonLink>
            </div>
          </>
        )}
      </div>

      {/* Recent orders */}
      <div className="mt-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="eyebrow">{t.account.recentOrders}</p>
          {orders.length > 0 && (
            <Link
              href={path("/account/orders")}
              className="link-underline font-label text-[0.72rem] uppercase tracking-wider2 text-gold-700"
            >
              {t.account.viewAllOrders}
            </Link>
          )}
        </div>

        {recent.length > 0 ? (
          <div className="space-y-5">
            {recent.map((order) => (
              <OrderCard key={order.id} order={order} compact />
            ))}
          </div>
        ) : (
          <div className="border border-ink-100 bg-white p-6">
            <p className="body-sm">{t.account.noOrdersYet}</p>
            <div className="mt-4">
              <ButtonLink href={path("/shop")} variant="primary" size="sm">
                {t.account.startShopping}
              </ButtonLink>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
