"use client";

import Image from "next/image";
import Link from "next/link";
import { PriceDisplay, ProductRating } from "@/components/ui/Primitives";
import { useI18n } from "@/i18n/LocaleProvider";
import { topRatedProducts } from "@/lib/services/products";
import { pick } from "@/i18n/config";

/*
 * The best-rated pieces, beneath the filters. It is a shortcut rather than a
 * filter: nothing here narrows the grid, so it sits outside the filter panel
 * and stays out of the drawer, where a list of links under a column of
 * controls would read as more filters.
 */
export default function TopRatedProducts({ limit = 6 }: { limit?: number }) {
  const { t, locale, path } = useI18n();
  const products = topRatedProducts(limit);

  if (products.length === 0) return null;

  return (
    <section className="mt-8 border-t border-ink-100 pt-6">
      <h3 className="eyebrow mb-4">{t.shop.topRated}</h3>
      <ul className="space-y-4">
        {products.map((product) => (
          <li key={product.id}>
            <Link
              href={path(`/product/${product.slug}`)}
              className="group flex items-center gap-3"
            >
              <span className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xs bg-ink-50">
                <Image
                  src={product.images[0]}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-[0.95rem] leading-snug text-ink-900 transition-colors group-hover:text-gold-700">
                  {pick(product.name, locale)}
                </span>
                <span className="mt-1 block">
                  <ProductRating rating={product.rating} showCount={false} />
                </span>
                <PriceDisplay
                  price={product.price}
                  salePrice={product.salePrice}
                  size="sm"
                  className="mt-1"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
