import type { Metadata } from "next";
import AccountDashboard from "@/components/account/AccountDashboard";
import { AccountShell } from "@/components/account/AccountShell";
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
    title: t.meta.accountTitle,
    description: t.meta.accountDescription,
    alternates: { canonical: `/${locale}/account` },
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
        title={t.account.title}
        crumbs={[{ label: t.common.home, to: "/" }, { label: t.account.title }]}
      />
      <AccountShell active="overview">
        <AccountDashboard />
      </AccountShell>
    </>
  );
}
