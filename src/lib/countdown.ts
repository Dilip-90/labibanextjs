/*
 * The clock behind the offers section.
 *
 * Two things have to be true at once. The remaining time depends on the
 * current moment, which the server and the browser never agree on, so the
 * first client render must match the server's or React reports a hydration
 * mismatch. And the deadline must never fall into the past, because a
 * storefront showing a dead countdown looks abandoned.
 *
 * So the deadline rolls — it is always the end of the current week in UTC,
 * which is the same instant for every visitor and is recomputed as weeks pass
 * — and the remaining time is published through `useSyncExternalStore` with a
 * server snapshot of `null`. A `null` means "not known yet", which is what
 * both the server and the first client render show.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export type Remaining = { days: number; hours: number; minutes: number; seconds: number };

/**
 * Midnight UTC at the start of the coming Monday. Identical for everyone, and
 * between one second and seven days away at any moment.
 */
export function weeklyDeadline(now: number = Date.now()): number {
  const date = new Date(now);
  const midnight = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  /* getUTCDay is 0 on Sunday, so Sunday is one day from the next Monday. */
  const daysUntilMonday = (8 - date.getUTCDay()) % 7 || 7;
  return midnight + daysUntilMonday * DAY;
}

/** Splits a positive millisecond span into whole days, hours, minutes, seconds. */
export function splitSpan(ms: number): Remaining {
  const clamped = Math.max(0, ms);
  return {
    days: Math.floor(clamped / DAY),
    hours: Math.floor((clamped % DAY) / HOUR),
    minutes: Math.floor((clamped % HOUR) / 60_000),
    seconds: Math.floor((clamped % 60_000) / 1000),
  };
}

/* ---------- The store ---------- */

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
/* `null` until the first tick, so the server and first client render agree. */
let snapshot: Remaining | null = null;

/* A new object every second would make useSyncExternalStore re-render even
   when nothing changed, so the snapshot is only replaced when it differs. */
function tick() {
  const next = splitSpan(weeklyDeadline() - Date.now());
  if (
    snapshot &&
    snapshot.days === next.days &&
    snapshot.hours === next.hours &&
    snapshot.minutes === next.minutes &&
    snapshot.seconds === next.seconds
  ) {
    return;
  }
  snapshot = next;
  for (const listener of listeners) listener();
}

export function subscribeCountdown(listener: () => void): () => void {
  listeners.add(listener);
  if (!timer) {
    tick();
    timer = setInterval(tick, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export const countdownSnapshot = (): Remaining | null => snapshot;
export const countdownServerSnapshot = (): Remaining | null => null;
