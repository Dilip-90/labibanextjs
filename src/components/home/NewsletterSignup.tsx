"use client";

import { Check, Mail, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { silenceOfferPopupFor } from "@/lib/services/offerPopup";

/* Deliberately plain: one @, something before it, a dotted domain after it. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/*
 * The top band of the footer, inside its cream field, so the two read as one
 * closing block rather than two stacked sections.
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
  const { account } = useAuth();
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

    /*
     * Someone who has just asked to hear about offers does not also need the
     * offer popup interrupting them, so signing up here silences it — for this
     * person only.
     */
    silenceOfferPopupFor(email, account?.email ?? null);
  };

  return (
    <div className="border-b border-gold-200/70">
      <div className="py-10 lg:py-12">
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
                  {/* The glyph alone, on the brand gold, to match the search
                      submit in the header. `.field` is 3.25rem tall and
                      `.btn-md` is 3rem, so the square is matched to the field
                      rather than left short. The wording stays as the
                      accessible name and as the tooltip. */}
                  <Button
                    type="submit"
                    variant="gold"
                    size="md"
                    arrow={false}
                    aria-label={t.home.newsletterCta}
                    title={t.home.newsletterCta}
                    className="shrink-0 px-0 sm:h-[3.25rem] sm:w-[3.25rem]"
                  >
                    <Send className="h-[1.15rem] w-[1.15rem]" aria-hidden />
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
    </div>
  );
}
