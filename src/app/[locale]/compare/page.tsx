import type { Metadata } from "next";
import CompareView from "@/components/product/CompareView";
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
    title: t.meta.compareTitle,
    description: t.meta.compareDescription,
    alternates: { canonical: `/${locale}/compare` },
  };
}

export default async function ComparePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader
        title={t.compare.title}
        crumbs={[{ label: t.common.home, to: "/" }, { label: t.compare.title }]}
      />
      <CompareView />
    </>
  );
}
