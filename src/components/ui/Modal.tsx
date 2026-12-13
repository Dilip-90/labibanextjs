"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useI18n } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { EASE_PREMIUM } from "@/lib/utils";

export function Modal({
  open,
  onClose,
  title,
  children,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const width = {
    sm: "max-w-md",
    md: "max-w-2xl",
    lg: "max-w-4xl",
  }[size];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-ink-900/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              "relative max-h-[92dvh] w-full overflow-y-auto rounded-t-xl bg-ivory shadow-lift sm:rounded-card",
              width,
            )}
            initial={{ opacity: 0, y: 32, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.99 }}
            transition={{ duration: 0.35, ease: EASE_PREMIUM }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-ink-100 bg-ivory/95 px-5 py-4 backdrop-blur sm:px-7">
              <h2 className="heading-sm text-[1.15rem]">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.nav.close}
                className="grid h-11 w-11 place-items-center rounded-xs text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700 sm:h-10 sm:w-10"
              >
                <X className="h-[1.15rem] w-[1.15rem]" aria-hidden />
              </button>
            </div>
            <div className="px-5 py-6 sm:px-7">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
