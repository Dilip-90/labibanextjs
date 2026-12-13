import type { Metadata } from "next";
import FaqView from "@/components/faq/FaqView";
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
    title: t.meta.faqTitle,
    description: t.meta.faqDescription,
    alternates: { canonical: `/${locale}/faq` },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader
        eyebrow={t.nav.faq}
        title={t.faq.title}
        text={t.faq.text}
        crumbs={[{ label: t.common.home, to: "/" }, { label: t.nav.faq }]}
      />
      <FaqView />
    </>
  );
}
