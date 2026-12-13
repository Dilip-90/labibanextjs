"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n/LocaleProvider";
import { localeList, switchLocalePath, type Locale } from "@/i18n/config";
import { currencyList, type CurrencyCode } from "@/i18n/currency";
import { cn } from "@/lib/utils";

function Dropdown({
  label,
  trigger,
  children,
  onDark,
  align = "end",
}: {
  label: string;
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
  onDark?: boolean;
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapper}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={label}
        className={cn(
          "flex items-center gap-1.5 font-label text-[0.8rem] uppercase tracking-wider2 transition-colors",
          onDark
            ? "text-ivory/90 hover:text-gold-300"
            : "text-ink-600 hover:text-gold-600",
        )}
      >
        {trigger}
        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform duration-250",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className={cn(
              "absolute top-[calc(100%+0.65rem)] z-50 min-w-[12rem] overflow-hidden rounded-card border border-ink-100 bg-white py-1.5 shadow-lift",
              align === "end" ? "end-0" : "start-0",
            )}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuRow({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start text-[0.92rem] transition-colors",
        active ? "text-gold-700" : "text-ink-700 hover:bg-gold-50",
      )}
    >
      <span>{children}</span>
      {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />}
    </button>
  );
}

export function LanguageSwitcher({ onDark }: { onDark?: boolean }) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const current = localeList.find((item) => item.code === locale);

  const change = (next: Locale) => {
    const search =
      typeof window === "undefined" ? "" : window.location.search;
    router.push(`${switchLocalePath(pathname, next)}${search}`);
  };

  return (
    <Dropdown
      label={t.nav.language}
      onDark={onDark}
      trigger={
        <span className="flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5" aria-hidden />
          <span>{current?.shortLabel}</span>
        </span>
      }
    >
      {(close) =>
        localeList.map((item) => (
          <MenuRow
            key={item.code}
            active={item.code === locale}
            onClick={() => {
              close();
              if (item.code !== locale) change(item.code);
            }}
          >
            <span lang={item.htmlLang}>{item.nativeLabel}</span>
          </MenuRow>
        ))
      }
    </Dropdown>
  );
}

export function CurrencySwitcher({ onDark }: { onDark?: boolean }) {
  const { currency, setCurrency, locale, t } = useI18n();

  return (
    <Dropdown
      label={t.nav.currency}
      onDark={onDark}
      trigger={<span>{currency}</span>}
    >
      {(close) =>
        currencyList.map((item) => (
          <MenuRow
            key={item.code}
            active={item.code === currency}
            onClick={() => {
              close();
              setCurrency(item.code as CurrencyCode);
            }}
          >
            {item.code} · {item.name[locale]}
          </MenuRow>
        ))
      }
    </Dropdown>
  );
}
