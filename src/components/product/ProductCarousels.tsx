"use client";

import ProductCard from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { getProductsByIds } from "@/lib/services/products";
import type { Product } from "@/types";

function Rail({ title, products }: { title: string; products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="container-lx py-section-sm">
      <SectionHeading title={title} align="start" />
      <div className="no-scrollbar mt-8 flex gap-5 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible lg:grid-cols-4">
        {products.map((product) => (
          <div key={product.id} className="w-[62vw] shrink-0 sm:w-auto">
            <ProductCard
              product={product}
              sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 62vw"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function RelatedProducts({ products }: { products: Product[] }) {
  const { t } = useI18n();
  return <Rail title={t.product.related} products={products} />;
}

export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const { t } = useI18n();
  const { recentlyViewed, hydrated } = useStore();

  if (!hydrated) return null;

  const products = getProductsByIds(
    recentlyViewed.filter((id) => id !== excludeId),
  ).slice(0, 4);

  return <Rail title={t.product.recentlyViewed} products={products} />;
}
