import type { Metadata } from "next";
import WishlistView from "@/components/product/WishlistView";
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
    title: t.meta.wishlistTitle,
    description: t.meta.wishlistDescription,
    alternates: { canonical: `/${locale}/wishlist` },
  };
}

export default async function WishlistPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader
        title={t.wishlist.title}
        crumbs={[{ label: t.common.home, to: "/" }, { label: t.wishlist.title }]}
      />
      <WishlistView />
    </>
  );
}
