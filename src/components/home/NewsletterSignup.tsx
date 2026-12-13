"use client";

import { Check, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/i18n/LocaleProvider";

/* Deliberately plain: one @, something before it, a dotted domain after it. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/*
 * Sits directly above the footer and carries the footer's cream field, so the
 * two read as one closing block.
 *
 * One line from `lg` up — mark and wording on the leading edge, the form on
 * the trailing edge — and a stacked column below it, where a single row would
 * leave the field only a few characters wide.
 *
 * Nothing is sent anywhere. This is a front-end demonstration, so the form
 * validates the address, confirms, and says plainly that no mail follows,
 * rather than implying a subscription that does not exist.
 */
export default function NewsletterSignup() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  const [done, setDone] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!EMAIL.test(email.trim())) {
      setError(true);
      return;
    }
    setError(false);
    setDone(true);
  };

  return (
    <section className="border-t border-gold-200/60 bg-cream">
      <div className="container-lx py-10 lg:py-12">
        <div className="flex flex-col items-center gap-7 text-center lg:flex-row lg:items-center lg:justify-between lg:gap-14 lg:text-start">
          {/* Mark and wording */}
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5 lg:min-w-0">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-100 text-gold-700">
              <Mail className="h-5 w-5" strokeWidth={1.5} aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="heading-sm">{t.home.newsletterTitle}</h2>
              <p className="body-sm mt-1.5">{t.home.newsletterText}</p>
            </div>
          </div>

          {/* Form */}
          <div className="w-full lg:w-auto lg:min-w-[30rem] lg:shrink-0">
            {done ? (
              <p
                role="status"
                className="inline-flex items-center gap-2.5 rounded-xs border border-gold-300 bg-white px-5 py-4 text-[1rem] text-ink-800"
              >
                <Check className="h-5 w-5 shrink-0 text-gold-700" aria-hidden />
                {t.home.newsletterDone}
              </p>
            ) : (
              <form noValidate onSubmit={submit}>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label className="sr-only" htmlFor="newsletter-email">
                    {t.home.newsletterPlaceholder}
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError(false);
                    }}
                    placeholder={t.home.newsletterPlaceholder}
                    aria-invalid={error}
                    aria-describedby={
                      error ? "newsletter-error" : "newsletter-note"
                    }
                    className="field flex-1"
                  />
                  {/* `.field` is 3.25rem tall and `.btn-md` is 3rem, so the
                      button is matched to the field rather than left short. */}
                  <Button
                    type="submit"
                    size="md"
                    className="sm:h-[3.25rem] sm:w-auto"
                  >
                    {t.home.newsletterCta}
                  </Button>
                </div>

                {error && (
                  <p id="newsletter-error" className="field-error mt-2.5 text-start">
                    {t.home.newsletterInvalid}
                  </p>
                )}

                <p
                  id="newsletter-note"
                  className="field-hint mt-2.5 text-center lg:text-start"
                >
                  {t.home.newsletterNote}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
