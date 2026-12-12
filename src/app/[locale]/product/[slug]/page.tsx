import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/product/ProductDetail";
import {
  RecentlyViewed,
  RelatedProducts,
} from "@/components/product/ProductCarousels";
import { locales, resolveLocale } from "@/i18n/config";
import { currencyInfo } from "@/i18n/currency";
import {
  effectivePrice,
  getProductBySlug,
  getProducts,
  getRelatedProducts,
  isInStock,
} from "@/lib/services/products";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getProducts().map((product) => ({ locale, slug: product.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const product = getProductBySlug(slug);
  if (!product) return {};

  return {
    title: product.name[locale],
    description: product.shortDescription[locale],
    alternates: { canonical: `/${locale}/product/${slug}` },
    openGraph: {
      type: "website",
      title: product.name[locale],
      description: product.shortDescription[locale],
      images: [{ url: product.images[0] }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);

  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getRelatedProducts(product, 4);

  // Prices are held in the base currency; structured data states it explicitly.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name[locale],
    description: product.description[locale],
    sku: product.sku,
    image: product.images,
    brand: { "@type": "Brand", name: site.name },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
    offers: {
      "@type": "Offer",
      price: effectivePrice(product),
      priceCurrency: currencyInfo.BDT.code,
      availability: isInStock(product)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Structured data only; the object above is built from local data.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail product={product} />
      <RelatedProducts products={related} />
      <RecentlyViewed excludeId={product.id} />
    </>
  );
}
