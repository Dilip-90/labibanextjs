import type { Metadata } from "next";
import CheckoutView from "@/components/checkout/CheckoutView";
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
    title: t.meta.checkoutTitle,
    description: t.meta.checkoutDescription,
    alternates: { canonical: `/${locale}/checkout` },
    robots: { index: false, follow: false },
  };
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader
        title={t.checkout.title}
        crumbs={[
          { label: t.common.home, to: "/" },
          { label: t.cart.title, to: "/cart" },
          { label: t.checkout.title },
        ]}
      />
      <CheckoutView />
    </>
  );
}
