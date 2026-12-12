import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import CatalogueBrowser from "@/components/product/CatalogueBrowser";
import { CategoryHero } from "@/components/ui/CategoryHero";
import { getDictionary, format } from "@/i18n";
import { locales, resolveLocale, href } from "@/i18n/config";
import {
  getCategories,
  getCategoryBySlug,
  getProductsByCategory,
} from "@/lib/services/products";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getCategories().map((category) => ({ locale, slug: category.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const category = getCategoryBySlug(slug);
  if (!category) return {};

  return {
    title: category.name[locale],
    description: category.description[locale],
    alternates: { canonical: `/${locale}/category/${slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const t = getDictionary(locale);

  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const products = getProductsByCategory(category.slug);

  return (
    <>
      <CategoryHero
        eyebrow={t.nav.shop}
        title={category.name[locale]}
        text={category.description[locale]}
        image={category.image}
        productCount={
          products.length === 1
            ? t.shop.resultsOne
            : format(t.shop.resultsMany, { count: products.length })
        }
        crumbs={[
          { label: t.common.home, to: "/" },
          { label: t.shop.title, to: "/shop" },
          { label: category.name[locale] },
        ]}
      />

      {/* Subcategory navigation */}
      <nav
        aria-label={t.shop.subcategory}
        className="border-b border-ink-100 bg-ivory"
      >
        <div className="container-lx flex gap-2 overflow-x-auto py-4 no-scrollbar">
          {category.subcategories.map((sub) => (
            <Link
              key={sub.slug}
              href={href(locale, `/category/${category.slug}/${sub.slug}`)}
              className="shrink-0 border border-ink-100 bg-white px-4 py-2 font-label text-[0.72rem] text-ink-700 transition-colors hover:border-gold-400 hover:text-gold-700"
            >
              {sub.name[locale]}
            </Link>
          ))}
        </div>
      </nav>

      <CatalogueBrowser products={products} lockedCategory={category.slug} />
    </>
  );
}
