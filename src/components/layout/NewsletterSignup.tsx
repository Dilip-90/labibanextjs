"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/i18n/LocaleProvider";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/*
 * Newsletter signup. Like the contact form, this is frontend-only: there is no
 * mailing list behind it, so the confirmation is simulated and nothing is sent
 * or stored. Point `submit` at a real endpoint to make it live.
 */
export default function NewsletterSignup() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError(t.footer.newsletterInvalid);
      return;
    }
    setError(null);
    setEmail("");
    setDone(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,32rem)] lg:items-center lg:gap-12">
      <div>
        <h2 className="heading-md text-ink-900">{t.footer.newsletterTitle}</h2>
        <p className="body-base mt-2">{t.footer.newsletterText}</p>
      </div>

      {done ? (
        <p className="flex items-center gap-3 rounded-xs border border-emerald-500/30 bg-emerald-50 px-5 py-4 text-[0.975rem] font-medium text-emerald-600">
          <Check className="h-5 w-5 shrink-0" aria-hidden />
          {t.footer.newsletterDone}
        </p>
      ) : (
        <form noValidate onSubmit={submit}>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
              }}
              aria-label={t.footer.newsletterPlaceholder}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "newsletter-error" : undefined}
              placeholder={t.footer.newsletterPlaceholder}
              dir="ltr"
              className="field flex-1 border-ink-200 bg-white"
            />
            <button type="submit" className="btn btn-gold btn-md shrink-0 sm:px-8">
              {t.footer.newsletterCta}
            </button>
          </div>
          {error && (
            <p id="newsletter-error" role="alert" className="field-error mt-2">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
