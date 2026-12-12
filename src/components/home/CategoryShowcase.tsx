"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";
import { getCategories, getProductsByCategory } from "@/lib/services/products";

const categories = getCategories();

export default function CategoryShowcase() {
  const { t, locale, path, f } = useI18n();

  return (
    <section className="container-lx py-section">
      <SectionHeading
        eyebrow={t.nav.shop}
        title={t.home.categoriesTitle}
        text={t.home.categoriesText}
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {categories.map((category, index) => {
          const count = getProductsByCategory(category.slug).length;
          return (
            <Reveal key={category.slug} delay={index * 0.08}>
              <Link
                href={path(`/category/${category.slug}`)}
                className="group relative block aspect-[16/10] overflow-hidden bg-ink-900"
              >
                <Image
                  src={category.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 45vw, 90vw"
                  className="img-zoom object-cover object-center opacity-70"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/35 to-transparent" />

                <span className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <span className="block font-label text-[0.68rem] uppercase tracking-wider2 text-gold-300">
                    {f(t.shop.resultsMany, { count })}
                  </span>
                  <span className="mt-2 block font-display text-[1.75rem] font-light leading-tight text-ivory sm:text-[2.1rem]">
                    {category.name[locale]}
                  </span>
                  <span className="mt-2 block max-w-md text-[0.9rem] text-ivory/70">
                    {category.description[locale]}
                  </span>
                  <span className="mt-4 inline-flex items-center gap-2 font-label text-[0.7rem] uppercase tracking-wider2 text-gold-300">
                    {t.nav.viewAll}
                    <ArrowRight
                      className="flip-rtl h-3.5 w-3.5 transition-transform duration-400 group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>

      {/* Subcategory links */}
      <div className="mt-10 flex flex-wrap justify-center gap-2.5">
        {categories.flatMap((category) =>
          category.subcategories.map((sub) => (
            <Link
              key={`${category.slug}-${sub.slug}`}
              href={path(`/category/${category.slug}/${sub.slug}`)}
              className="border border-ink-100 bg-white px-4 py-2 font-label text-[0.72rem] text-ink-700 transition-colors hover:border-gold-400 hover:text-gold-700"
            >
              {sub.name[locale]}
            </Link>
          )),
        )}
      </div>
    </section>
  );
}
