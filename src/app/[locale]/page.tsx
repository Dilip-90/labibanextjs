import Hero from "@/components/home/Hero";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import FeaturedTabs from "@/components/home/FeaturedTabs";
import NewsletterSignup from "@/components/home/NewsletterSignup";
import ProductRail from "@/components/home/ProductRail";
import PromotionalBanner from "@/components/home/PromotionalBanner";
import SpecialOffers from "@/components/home/SpecialOffers";
import TopCategories from "@/components/home/TopCategories";
import { getDictionary } from "@/i18n";
import { resolveLocale } from "@/i18n/config";
import {
  getBestSellers,
  getFeaturedFirst,
  getNewArrivals,
  getOnSaleProducts,
} from "@/lib/services/products";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  /*
   * Every section is handed its products here, so none of them reads the
   * catalogue for itself. The featured section gets the whole catalogue,
   * promoted styles first, because its tabs narrow by range.
   */
  const featured = getFeaturedFirst();
  const offers = getOnSaleProducts(4);
  const newArrivals = getNewArrivals(4);
  const bestSellers = getBestSellers(4);

  return (
    <>
      <Hero />
      <CategoryShowcase />
      <TopCategories />
      <FeaturedTabs products={featured} />
      <SpecialOffers products={offers} />
      <PromotionalBanner />
      <ProductRail
        eyebrow={t.nav.newIn}
        title={t.home.newArrivalsTitle}
        text={t.home.newArrivalsText}
        products={newArrivals}
        viewAllTo="/shop?sort=newest"
      />
      <ProductRail
        title={t.home.bestSellersTitle}
        text={t.home.bestSellersText}
        products={bestSellers}
        viewAllTo="/shop?sort=best-selling"
        tone="tint"
      />
      <NewsletterSignup />
    </>
  );
}
