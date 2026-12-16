"use client";

import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { MIN_PASSWORD_LENGTH } from "@/lib/services/accounts";
import { RETURN_TO, internalPath } from "@/lib/returnTo";
import { cn } from "@/lib/utils";
import type { AuthFailure } from "@/types";

type Mode = "signIn" | "register";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Toggle that reveals a password field, labelled for screen readers. */
function RevealToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? t.common.hide : t.common.show}
      aria-pressed={shown}
      className="absolute end-1.5 top-[2.4rem] grid h-11 w-11 place-items-center rounded-xs text-ink-600 transition-colors hover:bg-gold-50 hover:text-gold-700 sm:h-10 sm:w-10"
    >
      {shown ? (
        <EyeOff className="h-[1.1rem] w-[1.1rem]" aria-hidden />
      ) : (
        <Eye className="h-[1.1rem] w-[1.1rem]" aria-hidden />
      )}
    </button>
  );
}

export default function AuthView() {
  const { t, path } = useI18n();
  const { signIn, register } = useAuth();
  const router = useRouter();

  /*
   * Where to go once the visitor is in. Pages that ask for a sign-in first —
   * checkout, the wishlist, the order history — name themselves here, so the
   * visitor lands back where they were going instead of on the dashboard.
   * Anything that is not a path on this site is ignored.
   *
   * Read when the form is submitted rather than with `useSearchParams`, which
   * would take this page out of static rendering and leave a visitor looking
   * at a loading state until the client bundle arrived. The address cannot
   * change while the form is on screen, so the later read is the same read.
   */
  const done = () => {
    const query = new URLSearchParams(window.location.search);
    router.push(path(internalPath(query.get(RETURN_TO)) ?? "/account"));
  };

  const [mode, setMode] = useState<Mode>("signIn");

  return (
    <div className="container-lx py-section-sm">
      <div className="mx-auto w-full max-w-md">
        {/* Mode switch */}
        <div
          role="tablist"
          aria-label={t.nav.account}
          className="mb-8 grid grid-cols-2 overflow-hidden rounded-card border border-ink-100 bg-white"
        >
          {(["signIn", "register"] as Mode[]).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={mode === value}
              onClick={() => setMode(value)}
              /* The chosen tab carries the brand gold, like the submit below
                 it, so the page reads as one piece rather than ink above and
                 gold beneath. Ink lettering on gold, which is the pairing the
                 header bar and the footer already use.
 
                 The lettering is set through the `aria-selected` variant, not
                 a plain `text-` class: `.tab[aria-selected="true"]` in the
                 stylesheet turns the chosen tab gold-700, which would win on
                 specificity and leave gold-700 sitting on gold-500 at barely
                 2:1. */
              className={cn(
                "tab h-14 px-4",
                mode === value
                  ? "bg-gold-500 aria-selected:text-ink-900"
                  : "text-ink-700 hover:bg-gold-50 hover:text-gold-700",
              )}
            >
              {value === "signIn" ? t.auth.tabSignIn : t.auth.tabRegister}
            </button>
          ))}
        </div>

        {/* Remounting on mode change clears the other form's state. */}
        {mode === "signIn" ? (
          <SignInForm
            key="signIn"
            onDone={done}
            onSwitch={() => setMode("register")}
            signIn={signIn}
          />
        ) : (
          <RegisterForm
            key="register"
            onDone={done}
            onSwitch={() => setMode("signIn")}
            register={register}
          />
        )}
      </div>
    </div>
  );
}

/* ---------- Sign in ---------- */

function SignInForm({
  onDone,
  onSwitch,
  signIn,
}: {
  onDone: () => void;
  onSwitch: () => void;
  signIn: ReturnType<typeof useAuth>["signIn"];
}) {
  const { t, path } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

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

    const next: typeof errors = {};
    if (!email.trim()) next.email = t.auth.emailRequired;
    else if (!EMAIL_RE.test(email.trim())) next.email = t.auth.invalidEmail;
    if (!password) next.password = t.auth.passwordRequired;

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);

    if (result.ok) onDone();
    else setErrors({ form: failureMessage(result.reason) });
  }

  return (
    <section>
      <h1 className="heading-md">{t.auth.signInTitle}</h1>
      <p className="body-base mt-3">{t.auth.signInText}</p>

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

        <div className="relative">
          <Input
            type={shown ? "text" : "password"}
            label={t.auth.password}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            className="pe-12"
            required
          />
          <RevealToggle shown={shown} onToggle={() => setShown((v) => !v)} />
        </div>

        <div className="flex justify-end">
          <ButtonLink href={path("/forgot-password")} variant="ghost" size="sm">
            {t.auth.forgotLink}
          </ButtonLink>
        </div>

        <Button type="submit" variant="gold" fullWidth loading={busy}>
          {t.auth.signInCta}
        </Button>
      </form>

      <p className="body-sm mt-7 text-center">
        {t.auth.noAccount}{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="link-underline font-label text-[0.85rem] text-gold-700"
        >
          {t.auth.createOne}
        </button>
      </p>
    </section>
  );
}

/* ---------- Register ---------- */

function RegisterForm({
  onDone,
  onSwitch,
  register,
}: {
  onDone: () => void;
  onSwitch: () => void;
  register: ReturnType<typeof useAuth>["register"];
}) {
  const { t } = useI18n();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [shown, setShown] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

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
    if (!form.firstName.trim()) next.firstName = t.auth.nameRequired;
    if (!form.lastName.trim()) next.lastName = t.auth.nameRequired;

    if (!form.email.trim()) next.email = t.auth.emailRequired;
    else if (!EMAIL_RE.test(form.email.trim())) next.email = t.auth.invalidEmail;

    const digits = form.phone.replace(/[^\d]/g, "");
    if (!form.phone.trim()) next.phone = t.auth.phoneRequired;
    else if (digits.length < 8 || digits.length > 15) next.phone = t.auth.invalidPhone;

    if (!form.password) next.password = t.auth.passwordRequired;
    else if (form.password.length < MIN_PASSWORD_LENGTH) next.password = t.auth.passwordTooShort;

    if (form.confirmPassword !== form.password) {
      next.confirmPassword = t.auth.passwordsDoNotMatch;
    }

    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setBusy(true);
    const result = await register({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      password: form.password,
    });
    setBusy(false);

    if (result.ok) onDone();
    else setErrors({ form: failureMessage(result.reason) });
  }

  return (
    <section>
      <h1 className="heading-md">{t.auth.registerTitle}</h1>
      <p className="body-base mt-3">{t.auth.registerText}</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {errors.form && (
          <p role="alert" className="rounded-xs border border-berry-500/35 bg-berry-50 px-4 py-3 text-[0.95rem] font-medium text-berry-700">
            {errors.form}
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label={t.auth.firstName}
            autoComplete="given-name"
            value={form.firstName}
            onChange={set("firstName")}
            error={errors.firstName}
            required
          />
          <Input
            label={t.auth.lastName}
            autoComplete="family-name"
            value={form.lastName}
            onChange={set("lastName")}
            error={errors.lastName}
            required
          />
        </div>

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
          type="tel"
          label={t.auth.phone}
          autoComplete="tel"
          dir="ltr"
          value={form.phone}
          onChange={set("phone")}
          error={errors.phone}
          required
        />

        <div className="relative">
          <Input
            type={shown ? "text" : "password"}
            label={t.auth.password}
            autoComplete="new-password"
            value={form.password}
            onChange={set("password")}
            error={errors.password}
            hint={errors.password ? undefined : t.auth.passwordHint}
            className="pe-12"
            required
          />
          <RevealToggle shown={shown} onToggle={() => setShown((v) => !v)} />
        </div>

        <Input
          type={shown ? "text" : "password"}
          label={t.auth.confirmPassword}
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={set("confirmPassword")}
          error={errors.confirmPassword}
          required
        />

        <Button type="submit" variant="gold" fullWidth loading={busy}>
          {t.auth.registerCta}
        </Button>
      </form>

      <p className="body-sm mt-7 text-center">
        {t.auth.haveAccount}{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="link-underline font-label text-[0.85rem] text-gold-700"
        >
          {t.auth.signInInstead}
        </button>
      </p>
    </section>
  );
}
