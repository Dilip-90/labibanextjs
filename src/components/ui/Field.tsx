"use client";

import { forwardRef, useId } from "react";
import { AlertCircle, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* ——— Shared label / error shell ——————————————————— */

function FieldShell({
  id,
  label,
  error,
  hint,
  required,
  dark,
  children,
  className,
}: {
  id: string;
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  dark?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label
          htmlFor={id}
          className={cn("field-label mb-2", dark && "text-ivory/90")}
        >
          {label}
          {required && <span className="ms-1 text-berry-600">*</span>}
        </label>
      )}
      {children}
      {error ? (
        /* Sentence case rather than spaced capitals: an error has to be read,
           not scanned. The id is the one the control points at. */
        <p
          id={`${id}-error`}
          role="alert"
          className="field-error mt-2 flex items-start gap-1.5"
        >
          <AlertCircle className="mt-[0.15rem] h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className={cn("field-hint mt-2", dark && "text-ivory/80")}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ——— Input ———————————————————————————————————————— */

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "className"> {
  label?: string;
  error?: string;
  hint?: string;
  dark?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, dark, className, wrapperClassName, id, required, ...rest },
  ref,
) {
  const generated = useId();
  const fieldId = id ?? generated;

  return (
    <FieldShell
      id={fieldId}
      label={label}
      error={error}
      hint={hint}
      required={required}
      dark={dark}
      className={wrapperClassName}
    >
      <input
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
        }
        className={cn(
          "field",
          dark && "field-dark",
          error && "border-berry-500 focus:border-berry-500 focus:ring-berry-100",
          className,
        )}
        {...rest}
      />
    </FieldShell>
  );
});

/* ——— Textarea ————————————————————————————————————— */

interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> {
  label?: string;
  error?: string;
  hint?: string;
  dark?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, dark, className, wrapperClassName, id, required, ...rest },
  ref,
) {
  const generated = useId();
  const fieldId = id ?? generated;

  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} dark={dark} className={wrapperClassName}>
      <textarea
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
        }
        className={cn(
          "field h-auto resize-none py-3.5",
          dark && "field-dark",
          error && "border-berry-500 focus:border-berry-500",
          className,
        )}
        {...rest}
      />
    </FieldShell>
  );
});

/* ——— Select ——————————————————————————————————————— */

interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className" | "children"> {
  label?: string;
  error?: string;
  hint?: string;
  dark?: boolean;
  className?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  wrapperClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, dark, className, options, placeholder, wrapperClassName, id, required, ...rest },
  ref,
) {
  const generated = useId();
  const fieldId = id ?? generated;

  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} dark={dark} className={wrapperClassName}>
      <div className="relative">
        <select
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
          }
          className={cn(
            "field appearance-none pe-10",
            dark && "field-dark",
            error && "border-berry-500 focus:border-berry-500",
            className,
          )}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className={cn(
            "pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2",
            dark ? "text-ivory/70" : "text-gold-600",
          )}
        />
      </div>
    </FieldShell>
  );
});

/* ——— Checkbox / radio ————————————————————————————— */

export function Checkbox({
  checked,
  onChange,
  label,
  count,
  swatch,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  count?: number;
  swatch?: { hex: string; shadeHex: string };
}) {
  return (
    <label className="group flex cursor-pointer items-center gap-3 py-0.5 text-ink-700 transition-colors hover:text-gold-700">
      <span
        className={cn(
          "grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[2px] border transition-all duration-200",
          checked ? "border-gold-500 bg-gold-500" : "border-ink-200 group-hover:border-gold-400",
        )}
      >
        {checked && <span className="h-1.5 w-1.5 bg-ink-900" />}
      </span>
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
      {swatch && (
        <span
          className="h-4 w-4 shrink-0 rounded-full border border-ink-900/15"
          style={{
            backgroundImage: `linear-gradient(140deg, ${swatch.hex} 45%, ${swatch.shadeHex} 100%)`,
          }}
        />
      )}
      <span className="body-sm flex-1 text-current">{label}</span>
      {count !== undefined && (
        <span className="font-label text-[0.8rem] text-ink-500">{count}</span>
      )}
    </label>
  );
}

export function RadioCard({
  checked,
  onChange,
  title,
  description,
  meta,
  name,
}: {
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
  meta?: string;
  name: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3.5 rounded-xs border p-4 transition-all duration-250 ease-premium sm:p-5",
        checked
          ? "border-gold-500 bg-gold-50 shadow-inset"
          : "border-ink-100 bg-white hover:border-gold-300",
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span
        className={cn(
          "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition-all duration-200",
          checked ? "border-gold-500" : "border-ink-200",
        )}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-gold-500" />}
      </span>
      <span className="flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-900">
            {title}
          </span>
          {meta && (
            <span className="font-display text-base text-gold-700">{meta}</span>
          )}
        </span>
        <span className="body-sm mt-1.5 block">{description}</span>
      </span>
    </label>
  );
}
