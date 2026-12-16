/* Server-safe localStorage access: reads fall back and writes no-op when
   storage is unavailable. */

const canUseStorage = () =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export function readJSON<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or disabled */
  }
}

export function removeKey(key: string): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export const STORAGE_KEYS = {
  cart: "labiba.cart.v2",
  wishlist: "labiba.wishlist.v2",
  compare: "labiba.compare.v1",
  recentlyViewed: "labiba.recently-viewed.v1",
  checkout: "labiba.checkout-draft.v1",
} as const;

/*
 * Accounts, sessions and orders used to be kept here too. They are in the
 * shop's database now, and the session is an httpOnly cookie, so those keys
 * are gone rather than left to go stale.
 */
