"use client";

import { CheckCircle2, Info } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { useI18n } from "@/i18n/LocaleProvider";

type FormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

const EMPTY: FormState = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export default function ContactForm() {
  const { t } = useI18n();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {},
  );
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key: keyof FormState) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    const next: Partial<Record<keyof FormState, string>> = {};
    (["name", "email", "subject", "message"] as const).forEach((key) => {
      if (!form[key].trim()) next[key] = t.contact.required;
    });

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())
    ) {
      next.email = t.contact.invalidEmail;
    }

    const digits = form.phone.replace(/[^\d]/g, "");
    if (form.phone.trim() && (digits.length < 8 || digits.length > 15)) {
      next.phone = t.contact.invalidPhone;
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // Frontend-only submission: the success state is simulated.
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setSent(true);
      setForm(EMPTY);
    }, 700);
  };

  if (sent) {
    return (
      <div className="border border-emerald-500/30 bg-emerald-50 p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-emerald-500">
          <CheckCircle2 className="h-7 w-7" aria-hidden />
        </span>
        <h2 className="heading-sm mt-5">{t.contact.success}</h2>
        <p className="body-base mt-2">{t.contact.successText}</p>
        <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
          {t.contact.sendAnother}
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="border border-ink-100 bg-white p-6 sm:p-8">
      <h2 className="font-label text-[0.8rem] uppercase tracking-wider2 text-ink-800">
        {t.contact.formTitle}
      </h2>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Input
          label={t.contact.name}
          required
          value={form.name}
          error={errors.name}
          autoComplete="name"
          onChange={(event) => set("name")(event.target.value)}
        />
        <Input
          label={t.contact.emailField}
          type="email"
          required
          value={form.email}
          error={errors.email}
          autoComplete="email"
          dir="ltr"
          onChange={(event) => set("email")(event.target.value)}
        />
        <Input
          label={t.contact.phoneField}
          type="tel"
          value={form.phone}
          error={errors.phone}
          autoComplete="tel"
          dir="ltr"
          onChange={(event) => set("phone")(event.target.value)}
        />
        <Input
          label={t.contact.subject}
          required
          value={form.subject}
          error={errors.subject}
          onChange={(event) => set("subject")(event.target.value)}
        />
        <Textarea
          label={t.contact.message}
          required
          rows={5}
          value={form.message}
          error={errors.message}
          wrapperClassName="sm:col-span-2"
          onChange={(event) => set("message")(event.target.value)}
        />
      </div>

      <p className="mt-5 flex items-start gap-2.5 bg-gold-50 px-4 py-3 text-[0.8rem] text-gold-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        {t.contact.demoNotice}
      </p>

      <Button
        type="submit"
        variant="gold"
        size="lg"
        loading={sending}
        className="mt-6"
      >
        {sending ? t.contact.sending : t.contact.send}
      </Button>
    </form>
  );
}
