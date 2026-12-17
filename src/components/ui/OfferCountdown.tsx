"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/LocaleProvider";
import {
  countdownSnapshot,
  countdownServerSnapshot,
  subscribeCountdown,
} from "@/lib/countdown";
import { cn } from "@/lib/utils";

/*
 * How long is left on the promotion, in days, hours, minutes and seconds.
 *
 * The clock is read through a store whose server snapshot is `null`, so the
 * first paint shows dashes rather than a figure the server and the browser
 * would disagree about; see src/lib/countdown.ts.
 *
 * Shared by the home page's offers section and the offers page itself, so the
 * two never quote different times for the same promotion.
 */
export function OfferCountdown({
  align = "end",
  className,
}: {
  /** Which edge the heading and boxes sit against once there is room. */
  align?: "start" | "end";
  className?: string;
}) {
  const { t } = useI18n();
  const remaining = useSyncExternalStore(
    subscribeCountdown,
    countdownSnapshot,
    countdownServerSnapshot,
  );

  const parts: { value: number | null; unit: string }[] = [
    { value: remaining?.days ?? null, unit: t.home.offersDays },
    { value: remaining?.hours ?? null, unit: t.home.offersHours },
    { value: remaining?.minutes ?? null, unit: t.home.offersMinutes },
    { value: remaining?.seconds ?? null, unit: t.home.offersSeconds },
  ];

  return (
    <div
      className={cn(
        "flex flex-col items-start gap-2",
        align === "end" ? "sm:items-end" : "sm:items-start",
        className,
      )}
    >
      <p className="font-label text-[0.78rem] font-semibold uppercase tracking-wider2 text-ink-600">
        {t.home.offersEndsIn}
      </p>
      <div
        className="flex items-center gap-2"
        role="timer"
        aria-label={t.home.offersEndsIn}
      >
        {parts.map((part) => (
          <span
            key={part.unit}
            className="grid h-[3.6rem] w-[3.6rem] place-items-center rounded-card bg-ink-900"
          >
            {/* The label face, not the display serif: its 1 is unambiguous. */}
            <span className="font-label text-[1.25rem] font-semibold leading-none tabular-nums text-ivory">
              {part.value === null ? "--" : String(part.value).padStart(2, "0")}
            </span>
            <span className="mt-0.5 font-label text-[0.68rem] font-semibold uppercase tracking-label text-gold-300">
              {part.unit}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
