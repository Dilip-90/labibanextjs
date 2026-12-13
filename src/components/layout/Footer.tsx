"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { footerHelpLinks, footerLegalLinks, footerShopLinks } from "@/data/navigation";
import { getCategories } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { site } from "@/lib/site";

const categories = getCategories();

export default function Footer() {
  const { t, locale, path } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-900 text-ivory/70">
      <div className="container-lx py-section-sm">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand and contact */}
          <div>
            <Logo size={56} onDark />
            <p className="body-sm mt-5 max-w-xs text-ivory/60">
              {t.meta.homeDescription}
            </p>

            <ul className="mt-6 space-y-3 text-[0.85rem]">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden />
                <a
                  href={`tel:${site.phone.replace(/\s/g, "")}`}
                  className="transition-colors hover:text-gold-300"
                  dir="ltr"
                >
                  {site.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden />
                <a
                  href={`mailto:${site.email}`}
                  className="transition-colors hover:text-gold-300"
                >
                  {site.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden />
                <span className="text-ivory/60">{site.address}</span>
              </li>
            </ul>
          </div>

          {/* Shop */}
          <FooterColumn title={t.footer.shop}>
            {footerShopLinks.map((item) => (
              <FooterLink key={item.path} to={path(item.path)}>
                {t.nav[item.labelKey]}
              </FooterLink>
            ))}
          </FooterColumn>

          {/* Categories */}
          <FooterColumn title={t.footer.categories}>
            {categories.flatMap((category) =>
              category.subcategories.map((sub) => (
                <FooterLink
                  key={`${category.slug}-${sub.slug}`}
                  to={path(`/category/${category.slug}/${sub.slug}`)}
                >
                  {sub.name[locale]}
                </FooterLink>
              )),
            )}
          </FooterColumn>

          {/* Help and social */}
          <div>
            <FooterColumn title={t.footer.help}>
              {footerHelpLinks.map((item) => (
                <FooterLink key={item.path} to={path(item.path)}>
                  {t.nav[item.labelKey]}
                </FooterLink>
              ))}
            </FooterColumn>

            <div className="mt-8">
              <FooterColumn title={t.footer.legal}>
                {footerLegalLinks.map((item) => (
                  <FooterLink key={item.path} to={path(item.path)}>
                    {t.nav[item.labelKey]}
                  </FooterLink>
                ))}
              </FooterColumn>
            </div>

            <p className="eyebrow mt-8 mb-3 text-gold-400">{t.contact.followUs}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {site.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[0.85rem] transition-colors hover:text-gold-300"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-ivory/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-label text-[0.7rem] text-ivory/45">
            © {year} {site.name}. {t.footer.rights}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-label text-[0.65rem] uppercase tracking-wider2 text-ivory/40">
              {t.footer.paymentsTitle}
            </span>
            {site.paymentMethods.map((method) => (
              <span
                key={method}
                className="border border-ivory/15 px-2.5 py-1 font-label text-[0.65rem] text-ivory/55"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="eyebrow mb-4 text-gold-400">{title}</p>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={to} className="text-[0.875rem] transition-colors hover:text-gold-300">
        {children}
      </Link>
    </li>
  );
}
