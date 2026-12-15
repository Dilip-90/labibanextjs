"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { faqEntries, faqGroups } from "@/data/faq";
import { useI18n } from "@/i18n/LocaleProvider";
import type { FaqGroup } from "@/types";
import { pick } from "@/i18n/config";

/* Grouped accordion. One answer open at a time keeps the page easy to scan. */
export default function FaqView() {
  const { t, locale, path } = useI18n();
  const [open, setOpen] = useState<string | null>(faqEntries[0]?.id ?? null);

  return (
    <div className="container-lx py-section-sm">
      <div className="grid gap-12 lg:grid-cols-[1fr_18rem] lg:gap-16">
        <div className="min-w-0 max-w-3xl">
          {faqGroups.map((group) => {
            const entries = faqEntries.filter((e) => e.group === group.id);
            if (entries.length === 0) return null;

            return (
              <section key={group.id} id={group.id} className="mb-12 last:mb-0">
                <h2 className="heading-sm border-b border-ink-100 pb-4">
                  {pick(group.label, locale)}
                </h2>

                <ul>
                  {entries.map((entry) => {
                    const isOpen = open === entry.id;
                    return (
                      <li key={entry.id} className="border-b border-ink-100">
                        <h3>
                          <button
                            type="button"
                            onClick={() => setOpen(isOpen ? null : entry.id)}
                            aria-expanded={isOpen}
                            aria-controls={`faq-${entry.id}`}
                            className="flex w-full items-center justify-between gap-4 py-5 text-start transition-colors hover:text-gold-700"
                          >
                            <span className="font-display text-[1.05rem] leading-snug text-ink-900">
                              {pick(entry.question, locale)}
                            </span>
                            <span
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-600"
                              aria-hidden
                            >
                              {isOpen ? (
                                <Minus className="h-3.5 w-3.5" />
                              ) : (
                                <Plus className="h-3.5 w-3.5" />
                              )}
                            </span>
                          </button>
                        </h3>

                        <div
                          id={`faq-${entry.id}`}
                          role="region"
                          hidden={!isOpen}
                          className="pb-6"
                        >
                          <p className="body-base max-w-2xl">{pick(entry.answer, locale)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          {/* Jump links */}
          <nav aria-label={t.faq.title}>
            <p className="eyebrow mb-4">{t.faq.title}</p>
            <ul className="space-y-1 border-t border-ink-100 pt-3">
              {faqGroups.map((group) => (
                <li key={group.id}>
                  <a
                    href={`#${group.id}`}
                    className="block py-3 text-[0.95rem] text-ink-600 transition-colors hover:text-gold-700"
                  >
                    {pick(group.label, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="card mt-8 border-gold-200 bg-gold-50/60 p-5">
            <p className="font-display text-[1.05rem] text-ink-900">{t.faq.stillNeedHelp}</p>
            <p className="body-sm mt-2">{t.faq.stillNeedHelpText}</p>
            <div className="mt-4">
              <ButtonLink href={path("/contact")} variant="outline" size="sm">
                {t.faq.contactCta}
              </ButtonLink>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export const faqGroupIds: FaqGroup[] = faqGroups.map((g) => g.id);
