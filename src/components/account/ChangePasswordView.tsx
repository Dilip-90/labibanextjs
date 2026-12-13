"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { MIN_PASSWORD_LENGTH } from "@/lib/services/accounts";
import type { AuthFailure } from "@/types";

export default function ChangePasswordView() {
  const { t } = useI18n();
  const { changePassword } = useAuth();

  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDone(false);
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const failureMessage = (reason: AuthFailure) =>
    ({
      "email-taken": t.auth.emailTaken,
      "not-found": t.auth.notFound,
      "wrong-password": t.password.wrongCurrent,
      "weak-password": t.password.tooShort,
      unavailable: t.auth.unavailable,
    })[reason];

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    const next: Record<string, string | undefined> = {};
    if (!form.current) next.current = t.password.currentRequired;

    if (!form.next) next.next = t.auth.passwordRequired;
    else if (form.next.length < MIN_PASSWORD_LENGTH) next.next = t.password.tooShort;
    else if (form.next === form.current) next.next = t.password.sameAsOld;

    if (form.confirm !== form.next) next.confirm = t.password.mismatch;

    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setBusy(true);
    const result = await changePassword(form.current, form.next);
    setBusy(false);

    if (result.ok) {
      setForm({ current: "", next: "", confirm: "" });
      setErrors({});
      setDone(true);
    } else {
      setErrors({ form: failureMessage(result.reason) });
    }
  }

  return (
    <section>
      <h1 className="heading-md">{t.password.title}</h1>
      <p className="body-base mt-3">{t.password.text}</p>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-8 max-w-md space-y-5 border border-ink-100 bg-white p-5 sm:p-6"
      >
        {errors.form && (
          <p role="alert" className="border border-berry-500/30 bg-berry-500/5 px-4 py-3 text-[0.85rem] text-berry-500">
            {errors.form}
          </p>
        )}

        {done && (
          <p role="status" className="flex items-center gap-2 text-[0.85rem] text-emerald-500">
            <CheckCircle2 className="h-4 w-4" aria-hidden />
            {t.password.changed}
          </p>
        )}

        <Input
          type="password"
          label={t.password.current}
          autoComplete="current-password"
          value={form.current}
          onChange={set("current")}
          error={errors.current}
          required
        />

        <Input
          type="password"
          label={t.password.next}
          autoComplete="new-password"
          value={form.next}
          onChange={set("next")}
          error={errors.next}
          hint={errors.next ? undefined : t.auth.passwordHint}
          required
        />

        <Input
          type="password"
          label={t.password.confirm}
          autoComplete="new-password"
          value={form.confirm}
          onChange={set("confirm")}
          error={errors.confirm}
          required
        />

        <Button type="submit" variant="primary" loading={busy}>
          {t.password.cta}
        </Button>
      </form>
    </section>
  );
}
