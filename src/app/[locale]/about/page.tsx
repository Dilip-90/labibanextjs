import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { getDictionary } from "@/i18n";
import { href, resolveLocale } from "@/i18n/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.meta.aboutTitle,
    description: t.meta.aboutDescription,
    alternates: { canonical: `/${locale}/about` },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  const sections = [
    { title: t.about.makeTitle, text: t.about.makeText },
    { title: t.about.qualityTitle, text: t.about.qualityText },
    { title: t.about.serviceTitle, text: t.about.serviceText },
  ];

  return (
    <>
      <PageHeader
        eyebrow={t.nav.about}
        title={t.about.title}
        text={t.about.text}
        crumbs={[{ label: t.common.home, to: "/" }, { label: t.about.title }]}
      />

      {/* Introduction */}
      <section className="container-lx py-section-sm">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="heading-md">{t.about.introTitle}</h2>
            <div className="rule-gold mt-5 w-24" />
            <p className="body-lg mt-6">{t.about.introText}</p>
          </div>
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card bg-ink-50">
            <Image
              src="/images/product_1.jpeg"
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Detail sections */}
      <section className="bg-gold-50/50 py-section-sm">
        <div className="container-lx grid gap-10 md:grid-cols-3">
          {sections.map((section) => (
            <article key={section.title}>
              <h2 className="heading-sm">{section.title}</h2>
              <div className="rule-gold mt-4 w-16" />
              <p className="body-base mt-4">{section.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="container-lx py-section-sm">
        <div className="rounded-xs flex flex-col items-center gap-5 border border-gold-200 bg-white px-6 py-12 text-center">
          <h2 className="heading-md">{t.about.ctaTitle}</h2>
          <p className="body-base max-w-xl">{t.about.ctaText}</p>
          <Link
            href={href(locale, "/shop")}
            className="btn btn-gold btn-lg mt-2"
          >
            {t.about.ctaButton}
          </Link>
        </div>
      </section>
    </>
  );
}
