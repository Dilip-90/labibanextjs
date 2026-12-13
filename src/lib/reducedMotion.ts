/*
 * Whether the visitor has asked for reduced motion.
 *
 * The stylesheet already shortens CSS transitions under
 * `prefers-reduced-motion`, but the reveal animations are driven by
 * motion/react in JavaScript, which that rule cannot reach.
 *
 * Reading the media query during the first client render would change the
 * inline styles motion writes and so report a hydration mismatch, so the
 * answer is published the same way the rest of the app publishes
 * browser-only state: through `useSyncExternalStore`, with a server snapshot
 * of `false`. The first client render therefore matches the server, and the
 * subscription immediately corrects it — which settles the element on its
 * final position rather than animating it there.
 */

const QUERY = "(prefers-reduced-motion: reduce)";

let snapshot = false;
let list: MediaQueryList | null = null;
const listeners = new Set<() => void>();

function onChange() {
  const next = list?.matches ?? false;
  if (next === snapshot) return;
  snapshot = next;
  for (const listener of listeners) listener();
}

export function subscribeReducedMotion(listener: () => void): () => void {
  listeners.add(listener);
  if (!list && typeof window !== "undefined" && window.matchMedia) {
    list = window.matchMedia(QUERY);
    list.addEventListener("change", onChange);
    onChange();
  }
  return () => {
    listeners.delete(listener);
  };
}

export const reducedMotionSnapshot = () => snapshot;
export const reducedMotionServerSnapshot = () => false;
