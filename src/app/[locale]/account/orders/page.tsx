import type { Metadata } from "next";
import OrdersView from "@/components/account/OrdersView";
import { AccountShell } from "@/components/account/AccountShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { getDictionary } from "@/i18n";
import { resolveLocale } from "@/i18n/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.meta.ordersTitle,
    description: t.meta.ordersDescription,
    alternates: { canonical: `/${locale}/account/orders` },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader
        eyebrow={t.nav.account}
        title={t.orders.title}
        crumbs={[
          { label: t.common.home, to: "/" },
          { label: t.account.title, to: "/account" },
          { label: t.orders.title },
        ]}
      />
      <AccountShell active="orders">
        <OrdersView />
      </AccountShell>
    </>
  );
}
