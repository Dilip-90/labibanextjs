"use client";

import { Mail, MapPin, Phone, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import NewsletterSignup from "@/components/home/NewsletterSignup";
import { Logo } from "@/components/ui/Logo";
import { SocialIcon } from "@/components/ui/SocialIcon";
import {
  footerHelpLinks,
  footerLegalLinks,
  footerShopLinks,
} from "@/data/navigation";
import { getCategories } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Localized } from "@/i18n/config";
import { pick } from "@/i18n/config";

/** No column shows more than this before it offers the rest. */
const ROWS = 6;

type Row = { key: string; to: string; label?: string; labelKey?: string; name?: Localized };

/* The ranges, then everything inside them. */
function buildCategoryRows(): Row[] {
  const categories = getCategories();

  return [
    ...categories.map((category) => ({
      key: `c-${category.slug}`,
      to: `/category/${category.slug}`,
      name: category.name,
    })),
    ...categories.flatMap((category) =>
      category.subcategories.map((sub) => ({
        key: `s-${category.slug}-${sub.slug}`,
        to: `/category/${category.slug}/${sub.slug}`,
        name: sub.name,
      })),
    ),
  ];
}

/*
 * Four columns: the brand, two link lists and the contact details. Each list
 * shows six rows and offers the rest behind "View more", which opens them in
 * place rather than sending the visitor to a page that may not hold them.
 *
 * The newsletter is the footer's own top band rather than a section above it,
 * so the cream field reads as one closing block.
 */
export default function Footer() {
  const { t, locale, path } = useI18n();
  const year = new Date().getFullYear();
  const categoryRows = buildCategoryRows();

  /* The shop list already names the two ranges, so the category rows for them
     are dropped rather than listed a second time. */
  const shopLinks = footerShopLinks.map((item) => ({
    key: `shop-${item.path}`,
    to: item.path,
    labelKey: item.labelKey,
  }));
  const taken = new Set(shopLinks.map((item) => item.to));
  const shopRows: Row[] = [
    ...shopLinks,
    ...categoryRows.filter((row) => !taken.has(row.to)),
  ];

  const quickRows: Row[] = [
    ...footerHelpLinks.map((item) => ({
      key: `help-${item.path}`,
      to: item.path,
      labelKey: item.labelKey,
    })),
    ...footerLegalLinks.map((item) => ({
      key: `legal-${item.path}`,
      to: item.path,
      labelKey: item.labelKey,
    })),
  ];

  const label = (row: Row) =>
    row.name
      ? pick(row.name, locale)
      : row.labelKey
        ? t.nav[row.labelKey as keyof typeof t.nav]
        : (row.label ?? "");

  return (
    <footer>
      <div className="border-t border-gold-200/60 bg-cream text-ink-700">
        <div className="container-lx">
          <NewsletterSignup />

          {/* Four across from `xl`, the brand column widest of them, so the
              most of the brand line fits inside its cap. At `lg` four columns
              leave each about 210px, where only a few words would show, so the
              row pairs up until there is room. */}
          <div className="grid gap-x-10 gap-y-12 py-section-sm sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
            {/* 1 — brand */}
            <div>
              <Logo size={84} />
              {/* Whole lines only — see `.clamp-lines`. At the widths the
                  brand column actually takes, the line fits in three and is
                  shown in full; anything longer ends with an ellipsis. */}
              <p className="clamp-lines mt-5 max-w-md text-[1rem] leading-[1.7] text-ink-600">
                {t.footer.tagline}
              </p>

              <p className="eyebrow mb-3 mt-9 text-[1rem] text-ink-900">
                {t.footer.followUs}
              </p>
              <ul className="flex flex-wrap items-center gap-2.5">
                {site.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="grid h-11 w-11 place-items-center rounded-full bg-gold-600 text-white transition-colors duration-250 hover:bg-ink-900 hover:text-white"
                    >
                      <SocialIcon name={social.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2 — shop */}
            <FooterColumn title={t.footer.shop} rows={shopRows} render={label} path={path} more={t.nav.viewMore} />

            {/* 3 — quick links */}
            <FooterColumn title={t.footer.quickLinks} rows={quickRows} render={label} path={path} more={t.nav.viewMore} />

            {/* 4 — get in touch */}
            <div>
              <h2 className="eyebrow mb-4 text-[1rem] text-ink-900">
                {t.footer.getInTouch}
              </h2>
              <ul className="space-y-3.5 text-[1rem]">
                <ContactRow icon={<MapPin className="h-4 w-4" aria-hidden />} title={t.contact.address}>
                  {site.address}
                </ContactRow>
                <ContactRow icon={<Phone className="h-4 w-4" aria-hidden />} title={t.contact.phone}>
                  <a
                    href={`tel:${site.phone.replace(/\s/g, "")}`}
                    className="transition-colors hover:text-gold-700"
                    dir="ltr"
                  >
                    {site.phone}
                  </a>
                </ContactRow>
                <ContactRow icon={<Mail className="h-4 w-4" aria-hidden />} title={t.contact.email}>
                  <a
                    href={`mailto:${site.email}`}
                    className="break-all transition-colors hover:text-gold-700"
                  >
                    {site.email}
                  </a>
                </ContactRow>
                {/* The real mark in WhatsApp's own green, so the channel is
                    recognisable at a glance. */}
                <ContactRow
                  icon={<SocialIcon name="whatsapp" className="h-4 w-4" />}
                  iconClassName="bg-[#25D366] text-white"
                  title="WhatsApp"
                >
                  <a
                    href={site.whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-gold-700"
                    dir="ltr"
                  >
                    {site.whatsapp.display}
                  </a>
                </ContactRow>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Closing bar, on the brand gold */}
      <div className="bg-gold-500 text-ink-900">
        <div className="container-lx">
          <p className="py-6 text-center text-[0.95rem] text-ink-900/85">
            © {year} {site.name}. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}

function ContactRow({
  icon,
  iconClassName,
  title,
  children,
}: {
  icon: React.ReactNode;
  /** Overrides the gold disc, for a channel with a colour of its own. */
  iconClassName?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <span
        className={cn(
          "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold-500 text-ink-900",
          iconClassName,
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-label text-[0.78rem] font-semibold uppercase tracking-wider2 text-ink-900">
          {title}
        </span>
        <span className="mt-0.5 block">{children}</span>
      </span>
    </li>
  );
}

/* Six rows, then the rest on request. The remaining links are rendered only
   once asked for, so a collapsed column costs nothing to a screen reader. */
function FooterColumn({
  title,
  rows,
  render,
  path,
  more,
}: {
  title: string;
  rows: Row[];
  render: (row: Row) => string;
  path: (to?: string) => string;
  more: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? rows : rows.slice(0, ROWS);
  const hidden = rows.length - ROWS;

  return (
    <div>
      <h2 className="eyebrow mb-4 text-[1rem] text-ink-900">{title}</h2>
      <ul className="space-y-2.5">
        {shown.map((row) => (
          <li key={row.key}>
            <Link
              href={path(row.to)}
              className="inline-block py-0.5 text-[1rem] transition-colors hover:text-gold-700"
            >
              {render(row)}
            </Link>
          </li>
        ))}
      </ul>

      {hidden > 0 && !expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-4 inline-flex items-center gap-1.5 font-label text-[0.8rem] font-semibold uppercase tracking-wider2 text-gold-700 transition-colors hover:text-ink-900"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          {more}
        </button>
      )}
    </div>
  );
}
