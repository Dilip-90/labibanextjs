import type { Metadata } from "next";
import CartView from "@/components/cart/CartView";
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
    title: t.meta.cartTitle,
    description: t.meta.cartDescription,
    alternates: { canonical: `/${locale}/cart` },
  };
}

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader
        title={t.cart.title}
        crumbs={[{ label: t.common.home, to: "/" }, { label: t.cart.title }]}
      />
      <CartView />
    </>
  );
}
