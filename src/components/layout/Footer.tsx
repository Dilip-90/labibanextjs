"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import NewsletterSignup from "@/components/layout/NewsletterSignup";
import { footerHelpLinks, footerLegalLinks, footerShopLinks } from "@/data/navigation";
import { getCategories } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { site } from "@/lib/site";

const categories = getCategories();

/*
 * Two fields: a light champagne one carrying the newsletter and the link
 * columns, and a dark bar beneath it for the copyright and payment methods.
 * Keeping the body light means footer copy is read at the same contrast as the
 * rest of the page rather than as pale text on black.
 */
export default function Footer() {
  const { t, locale, path } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="bg-gold-50 text-ink-700">
        <div className="container-lx py-section-sm">
          <NewsletterSignup />

          <div className="mt-14 grid gap-10 border-t border-gold-200/70 pt-12 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] lg:gap-0">
            {/* Brand and contact */}
            <div className="lg:pe-10">
              <Logo size={64} />
              <p className="body-sm mt-5 max-w-xs">{t.meta.homeDescription}</p>

              <ul className="mt-6 space-y-3 text-[0.95rem]">
                <ContactRow icon={<Phone className="h-4 w-4" aria-hidden />}>
                  <a
                    href={`tel:${site.phone.replace(/\s/g, "")}`}
                    className="transition-colors hover:text-gold-700"
                    dir="ltr"
                  >
                    {site.phone}
                  </a>
                </ContactRow>
                <ContactRow icon={<Mail className="h-4 w-4" aria-hidden />}>
                  <a
                    href={`mailto:${site.email}`}
                    className="transition-colors hover:text-gold-700"
                  >
                    {site.email}
                  </a>
                </ContactRow>
                <ContactRow icon={<MapPin className="h-4 w-4" aria-hidden />}>
                  {site.address}
                </ContactRow>
              </ul>
            </div>

            {/* Shop */}
            <FooterColumn title={t.footer.shop} ruled>
              {footerShopLinks.map((item) => (
                <FooterLink key={item.path} to={path(item.path)}>
                  {t.nav[item.labelKey]}
                </FooterLink>
              ))}
            </FooterColumn>

            {/* Categories */}
            <FooterColumn title={t.footer.categories} ruled>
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

            {/* Help, policies and social */}
            <div className="lg:border-s lg:border-gold-200/70 lg:ps-10">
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

              <p className="eyebrow mb-3 mt-8 text-[0.8rem] text-ink-900">
                {t.footer.followUs}
              </p>
              <ul className="flex flex-wrap gap-2.5">
                {site.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center rounded-xs bg-gold-500 px-4 font-label text-[0.82rem] font-semibold text-ink-900 transition-colors hover:bg-gold-400 sm:h-10"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Dark bar */}
      <div className="bg-ink-900 text-ivory">
        <div className="container-lx">
          <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.9rem] text-ivory/85">
              © {year} {site.name}. {t.footer.rights}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-label text-[0.8rem] font-semibold uppercase tracking-wider2 text-ivory/70">
                {t.footer.paymentsTitle}
              </span>
              {site.paymentMethods.map((method) => (
                <span
                  key={method}
                  className="rounded-xs border border-ivory/25 px-2.5 py-1 font-label text-[0.8rem] font-medium text-ivory/90"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function ContactRow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold-500 text-ink-900">
        {icon}
      </span>
      <span>{children}</span>
    </li>
  );
}

function FooterColumn({
  title,
  ruled = false,
  children,
}: {
  title: string;
  /** Draws the column separator seen between the middle columns. */
  ruled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={ruled ? "lg:border-s lg:border-gold-200/70 lg:px-10" : undefined}>
      <p className="eyebrow mb-4 text-[0.8rem] text-ink-900">{title}</p>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={to}
        className="inline-block py-0.5 text-[0.975rem] transition-colors hover:text-gold-700"
      >
        {children}
      </Link>
    </li>
  );
}
