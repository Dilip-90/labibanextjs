import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { PageHeader } from "@/components/ui/PageHeader";
import { getLegalDocument } from "@/data/legal";
import { getDictionary } from "@/i18n";
import { resolveLocale } from "@/i18n/config";

const SLUG = "shipping-delivery-policy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const document = getLegalDocument(SLUG);
  if (!document) return {};
  return {
    title: document.title[locale],
    description: document.intro[locale],
    alternates: { canonical: `/${locale}/${SLUG}` },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const document = getLegalDocument(SLUG);
  if (!document) notFound();

  return (
    <>
      <PageHeader
        eyebrow={t.footer.legal}
        title={document.title[locale]}
        crumbs={[
          { label: t.common.home, to: "/" },
          { label: document.title[locale] },
        ]}
      />
      <LegalDocumentView document={document} locale={locale} />
    </>
  );
}
