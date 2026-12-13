"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { MIN_PASSWORD_LENGTH } from "@/lib/services/accounts";
import type { AuthFailure } from "@/types";

/*
 * Stands in for the "reset your password" step that normally follows a link
 * emailed to the customer. There is no mail server here, so the customer
 * confirms their email address and sets the new password in one go.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ForgotPasswordView() {
  const { t, path } = useI18n();
  const { resetPassword } = useAuth();

  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const failureMessage = (reason: AuthFailure) =>
    ({
      "email-taken": t.auth.emailTaken,
      "not-found": t.auth.notFound,
      "wrong-password": t.auth.wrongPassword,
      "weak-password": t.auth.passwordTooShort,
      unavailable: t.auth.unavailable,
    })[reason];

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    const next: Record<string, string | undefined> = {};
    if (!form.email.trim()) next.email = t.auth.emailRequired;
    else if (!EMAIL_RE.test(form.email.trim())) next.email = t.auth.invalidEmail;

    if (!form.password) next.password = t.auth.passwordRequired;
    else if (form.password.length < MIN_PASSWORD_LENGTH) next.password = t.auth.passwordTooShort;

    if (form.confirmPassword !== form.password) {
      next.confirmPassword = t.auth.passwordsDoNotMatch;
    }

    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setBusy(true);
    const result = await resetPassword(form.email, form.password);
    setBusy(false);

    if (result.ok) setDone(true);
    else setErrors({ form: failureMessage(result.reason) });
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
            value={form.email}
            onChange={set("email")}
            error={errors.email}
            required
          />

          <Input
            type="password"
            label={t.password.next}
            autoComplete="new-password"
            value={form.password}
            onChange={set("password")}
            error={errors.password}
            hint={errors.password ? undefined : t.auth.passwordHint}
            required
          />

          <Input
            type="password"
            label={t.password.confirm}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={set("confirmPassword")}
            error={errors.confirmPassword}
            required
          />

          <Button type="submit" variant="primary" fullWidth loading={busy}>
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
