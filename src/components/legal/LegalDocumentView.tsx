import Link from "next/link";
import { legalDocuments } from "@/data/legal";
import { getDictionary, format } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { formatDate } from "@/lib/utils";
import type { LegalDocument } from "@/types";
import { pick } from "@/i18n/config";

/*
 * Renders one policy page. Body copy comes from data/legal.ts, which holds
 * placeholder text until the admin area supplies the real wording — the
 * markup here does not change when it does.
 */
export function LegalDocumentView({
  document,
  locale,
}: {
  document: LegalDocument;
  locale: Locale;
}) {
  const t = getDictionary(locale);
  const others = legalDocuments.filter((d) => d.slug !== document.slug);

  return (
    <div className="container-lx py-section-sm">
      <div className="grid gap-12 lg:grid-cols-[1fr_16rem] lg:gap-16">
        <article className="min-w-0 max-w-3xl">
          <p className="body-sm">
            {format(t.legal.lastUpdated, { date: formatDate(document.updatedAt, locale) })}
          </p>

          <p className="body-lg mt-6">{pick(document.intro, locale)}</p>

          {document.sections.map((section, index) => (
            <section key={section.heading.en} className="mt-10">
              <h2 className="heading-sm">
                {index + 1}. {pick(section.heading, locale)}
              </h2>
              {section.body.map((paragraph, pIndex) => (
                <p key={pIndex} className="body-base mt-4">
                  {pick(paragraph, locale)}
                </p>
              ))}
            </section>
          ))}
        </article>

        {/* Sibling policies */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-4">{t.legal.relatedTitle}</p>
          <ul className="space-y-1 border-t border-ink-100 pt-3">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={href(locale, `/${other.slug}`)}
                  className="block py-3 text-[0.95rem] text-ink-600 transition-colors hover:text-gold-700"
                >
                  {pick(other.title, locale)}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={href(locale, "/faq")}
                className="block py-3 text-[0.95rem] text-ink-600 transition-colors hover:text-gold-700"
              >
                {t.nav.faq}
              </Link>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
