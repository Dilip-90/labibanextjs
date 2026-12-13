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
  recentlyViewed: "labiba.recently-viewed.v1",
  orders: "labiba.orders.v1",
  checkout: "labiba.checkout-draft.v1",
  currency: "labiba.currency.v1",
  accounts: "labiba.accounts.v1",
  session: "labiba.session.v1",
} as const;
