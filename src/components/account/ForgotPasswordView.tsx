"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useI18n } from "@/i18n/LocaleProvider";

/*
 * The first step of a password reset: the customer says which address to send
 * the link to.
 *
 * It deliberately does not set a new password. Accounts and their password
 * hashes are in the shop's database now, so letting anyone choose a new
 * password by typing an email address would hand over any account to whoever
 * knows the address. Issuing the link itself needs a single-use token and a
 * mail server, neither of which exists yet, so this confirms the request and
 * stops there.
 *
 * The answer never says whether the address has an account, which would
 * otherwise let anyone test addresses against the shop.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ForgotPasswordView() {
  const { t, path } = useI18n();

  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [done, setDone] = useState(false);

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    const next: Record<string, string | undefined> = {};
    if (!email.trim()) next.email = t.auth.emailRequired;
    else if (!EMAIL_RE.test(email.trim())) next.email = t.auth.invalidEmail;

    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setDone(true);
  }

  if (done) {
    return (
      <div className="container-lx py-section-sm">
        <div className="mx-auto w-full max-w-md text-center">
          <span className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-500">
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </span>
          <h1 className="heading-md">{t.auth.forgotTitle}</h1>
          <p className="body-base mt-3">{t.auth.forgotDone}</p>
          <div className="mt-8">
            <ButtonLink href={path("/login")} variant="primary">
              {t.auth.signInCta}
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-lx py-section-sm">
      <div className="mx-auto w-full max-w-md">
        <h1 className="heading-md">{t.auth.forgotTitle}</h1>
        <p className="body-base mt-3">{t.auth.forgotText}</p>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          {errors.form && (
            <p role="alert" className="rounded-xs border border-berry-500/35 bg-berry-50 px-4 py-3 text-[0.95rem] font-medium text-berry-700">
              {errors.form}
            </p>
          )}

          <Input
            type="email"
            label={t.auth.email}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />

          <Button type="submit" variant="primary" fullWidth>
            {t.auth.forgotCta}
          </Button>
        </form>

        <p className="body-sm mt-7 text-center">
          <ButtonLink href={path("/login")} variant="ghost" size="sm">
            {t.common.back}
          </ButtonLink>
        </p>
      </div>
    </div>
  );
}
