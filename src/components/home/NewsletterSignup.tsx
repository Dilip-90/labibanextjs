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
      <div className="container-lx py-16 lg:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-gold-100 text-gold-700">
            <Mail className="h-6 w-6" strokeWidth={1.5} aria-hidden />
          </span>

          <h2 className="heading-sm mt-6">{t.home.newsletterTitle}</h2>
          <p className="body-base mt-3">{t.home.newsletterText}</p>

          {done ? (
            <p
              role="status"
              className="mt-8 inline-flex items-center gap-2.5 rounded-xs border border-gold-300 bg-white px-5 py-4 text-[1rem] text-ink-800"
            >
              <Check className="h-5 w-5 shrink-0 text-gold-700" aria-hidden />
              {t.home.newsletterDone}
            </p>
          ) : (
            <form
              noValidate
              onSubmit={submit}
              className="mt-8 w-full max-w-xl"
            >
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
                <Button type="submit" size="md" className="sm:h-[3.25rem] sm:w-auto">
                  {t.home.newsletterCta}
                </Button>
              </div>

              {error && (
                <p id="newsletter-error" className="field-error mt-3 text-start">
                  {t.home.newsletterInvalid}
                </p>
              )}
            </form>
          )}

          <p id="newsletter-note" className="field-hint mt-5">
            {t.home.newsletterNote}
          </p>
        </div>
      </div>
    </section>
  );
}
