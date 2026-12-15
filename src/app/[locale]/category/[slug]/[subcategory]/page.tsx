import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogueBrowser from "@/components/product/CatalogueBrowser";
import { CategoryHero } from "@/components/ui/CategoryHero";
import { getDictionary, format } from "@/i18n";
import { locales, resolveLocale } from "@/i18n/config";
import {
  getCategories,
  getCategoryBySlug,
  getProductsByCategory,
  getSubcategory,
} from "@/lib/services/products";
import { ensureCatalogue } from "@/lib/catalogue/server";
import { pick } from "@/i18n/config";

export async function generateStaticParams() {
  await ensureCatalogue();

  return locales.flatMap((locale) =>
    getCategories().flatMap((category) =>
      category.subcategories.map((sub) => ({
        locale,
        slug: category.slug,
        subcategory: sub.slug,
      })),
    ),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string; subcategory: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug, subcategory } = await params;
  await ensureCatalogue();

  const locale = resolveLocale(rawLocale);
  const sub = getSubcategory(slug, subcategory);
  if (!sub) return {};

  return {
    title: pick(sub.name, locale),
    description: pick(sub.description, locale),
    alternates: { canonical: `/${locale}/category/${slug}/${subcategory}` },
  };
}

export default async function SubcategoryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string; subcategory: string }>;
}) {
  const { locale: rawLocale, slug, subcategory } = await params;
  await ensureCatalogue();

  const locale = resolveLocale(rawLocale);
  const t = getDictionary(locale);

  const category = getCategoryBySlug(slug);
  const sub = getSubcategory(slug, subcategory);
  if (!category || !sub) notFound();

  const products = getProductsByCategory(category.slug, sub.slug);

  return (
    <>
      <CategoryHero
        eyebrow={pick(category.name, locale)}
        title={pick(sub.name, locale)}
        text={pick(sub.description, locale)}
        image={products[0]?.images[0] ?? category.image}
        productCount={
          products.length === 1
            ? t.shop.resultsOne
            : format(t.shop.resultsMany, { count: products.length })
        }
        crumbs={[
          { label: t.common.home, to: "/" },
          { label: t.shop.title, to: "/shop" },
          { label: pick(category.name, locale), to: `/category/${category.slug}` },
          { label: pick(sub.name, locale) },
        ]}
      />

      <CatalogueBrowser
        products={products}
        lockedCategory={category.slug}
        lockedSubcategory={sub.slug}
      />
    </>
  );
}
