import type { Metadata } from "next";
import OrderConfirmationView from "@/components/checkout/OrderConfirmationView";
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
    title: t.meta.confirmationTitle,
    description: t.meta.confirmationDescription,
    robots: { index: false, follow: false },
  };
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ locale: string; orderId: string }>;
}) {
  const { orderId } = await params;
  return <OrderConfirmationView orderId={decodeURIComponent(orderId)} />;
}
