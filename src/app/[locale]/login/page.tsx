import type { Metadata } from "next";
import AuthView from "@/components/account/AuthView";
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
    title: t.meta.loginTitle,
    description: t.meta.loginDescription,
    alternates: { canonical: `/${locale}/login` },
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
        title={t.meta.loginTitle}
        crumbs={[{ label: t.common.home, to: "/" }, { label: t.nav.login }]}
      />
      <AuthView />
    </>
  );
}
