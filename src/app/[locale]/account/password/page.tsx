import type { Metadata } from "next";
import ChangePasswordView from "@/components/account/ChangePasswordView";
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
    title: t.meta.passwordTitle,
    description: t.meta.passwordDescription,
    alternates: { canonical: `/${locale}/account/password` },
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
        eyebrow={t.nav.account}
        title={t.password.title}
        crumbs={[
          { label: t.common.home, to: "/" },
          { label: t.account.title, to: "/account" },
          { label: t.password.title },
        ]}
      />
      <AccountShell active="password">
        <ChangePasswordView />
      </AccountShell>
    </>
  );
}
