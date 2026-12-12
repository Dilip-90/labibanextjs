import Hero from "@/components/home/Hero";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import ProductRail from "@/components/home/ProductRail";
import PromotionalBanner from "@/components/home/PromotionalBanner";
import { getDictionary } from "@/i18n";
import { resolveLocale } from "@/i18n/config";
import {
  getBestSellers,
  getFeaturedProducts,
  getNewArrivals,
} from "@/lib/services/products";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  const featured = getFeaturedProducts(4);
  const newArrivals = getNewArrivals(4);
  const bestSellers = getBestSellers(4);

  return (
    <>
      <Hero />

      <CategoryShowcase />

      <ProductRail
        eyebrow={t.nav.shop}
        title={t.home.featuredTitle}
        text={t.home.featuredText}
        products={featured}
        viewAllTo="/shop"
      />

      <PromotionalBanner />

      <ProductRail
        eyebrow={t.nav.newIn}
        title={t.home.newArrivalsTitle}
        text={t.home.newArrivalsText}
        products={newArrivals}
        viewAllTo="/shop?sort=newest"
        tone="tint"
      />

      <ProductRail
        title={t.home.bestSellersTitle}
        text={t.home.bestSellersText}
        products={bestSellers}
        viewAllTo="/shop?sort=best-selling"
      />
    </>
  );
}
