"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { footerHelpLinks, footerLegalLinks, footerShopLinks } from "@/data/navigation";
import { getCategories } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { site } from "@/lib/site";

const categories = getCategories();

const categoryLinks = categories.flatMap((category) =>
  category.subcategories.map((sub) => ({
    key: `${category.slug}-${sub.slug}`,
    to: `/category/${category.slug}/${sub.slug}`,
    name: sub.name,
  })),
);

/*
 * Two fields: a warm cream one carrying the brand block and four link columns,
 * and a dark bar beneath it for the centred copyright.
 *
 * The link columns stack on a phone, pair up from `sm`, run as a row of four
 * beneath the brand block from `lg`, and join it on one line at `xl`. The
 * separating rules only appear at `xl`, because at narrower widths they would
 * cut across a wrapped row.
 */
export default function Footer() {
  const { t, locale, path } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="border-t border-gold-200/60 bg-cream text-ink-700">
        <div className="container-lx py-section-sm">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[1.4fr_1fr_1.1fr_1fr_1fr] xl:gap-x-0">
            {/* Brand, contact and social */}
            <div className="sm:col-span-2 lg:col-span-4 xl:col-span-1 xl:pe-10">
              <Logo size={64} />
              <p className="body-sm mt-5 max-w-sm">{t.meta.homeDescription}</p>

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

              <p className="eyebrow mb-3 mt-7 text-[0.8rem] text-ink-900">
                {t.footer.followUs}
              </p>
              <ul className="flex flex-wrap items-center gap-3">
                {site.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="grid h-11 w-11 place-items-center rounded-full bg-gold-500 text-ink-900 transition-colors duration-250 hover:bg-ink-900 hover:text-gold-400"
                    >
                      <SocialIcon name={social.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Link columns */}
            <FooterColumn title={t.footer.shop}>
              {footerShopLinks.map((item) => (
                <FooterLink key={item.path} to={path(item.path)}>
                  {t.nav[item.labelKey]}
                </FooterLink>
              ))}
            </FooterColumn>

            <FooterColumn title={t.footer.categories}>
              {categoryLinks.map((item) => (
                <FooterLink key={item.key} to={path(item.to)}>
                  {item.name[locale]}
                </FooterLink>
              ))}
            </FooterColumn>

            <FooterColumn title={t.footer.help}>
              {footerHelpLinks.map((item) => (
                <FooterLink key={item.path} to={path(item.path)}>
                  {t.nav[item.labelKey]}
                </FooterLink>
              ))}
            </FooterColumn>

            <FooterColumn title={t.footer.legal}>
              {footerLegalLinks.map((item) => (
                <FooterLink key={item.path} to={path(item.path)}>
                  {t.nav[item.labelKey]}
                </FooterLink>
              ))}
            </FooterColumn>
          </div>
        </div>
      </div>

      {/* Dark bar */}
      <div className="bg-ink-900 text-ivory">
        <div className="container-lx">
          <p className="py-6 text-center text-[0.9rem] text-ivory/85">
            © {year} {site.name}. {t.footer.rights}
          </p>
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

/* Every link column is laid out identically, with the separating rule drawn
   only where the row is guaranteed to be a single line. */
function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="xl:border-s xl:border-gold-200/70 xl:px-8">
      <h2 className="eyebrow mb-4 text-[0.8rem] text-ink-900">{title}</h2>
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
