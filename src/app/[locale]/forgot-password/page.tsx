import type { Metadata } from "next";
import ForgotPasswordView from "@/components/account/ForgotPasswordView";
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
    title: t.meta.forgotTitle,
    description: t.meta.forgotDescription,
    alternates: { canonical: `/${locale}/forgot-password` },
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
        title={t.auth.forgotTitle}
        crumbs={[
          { label: t.common.home, to: "/" },
          { label: t.nav.login, to: "/login" },
          { label: t.nav.forgotPassword },
        ]}
      />
      <ForgotPasswordView />
    </>
  );
}
