import { readJSON, writeJSON, STORAGE_KEYS } from "@/lib/services/storage";
import { isCurrency, type CurrencyCode } from "./currency";

/*
 * The chosen currency lives in localStorage, which React reads through
 * useSyncExternalStore. The server snapshot is null so the first client render
 * matches the server, and React re-renders with the stored value once
 * hydration finishes.
 */

const listeners = new Set<() => void>();

let cached: CurrencyCode | null | undefined;

function read(): CurrencyCode | null {
  const stored = readJSON<string | null>(STORAGE_KEYS.currency, null);
  return isCurrency(stored ?? undefined) ? (stored as CurrencyCode) : null;
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeCurrency(listener: () => void): () => void {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEYS.currency) {
      cached = read();
      emit();
    }
  };

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getCurrencySnapshot(): CurrencyCode | null {
  if (cached === undefined) cached = read();
  return cached;
}

export function getCurrencyServerSnapshot(): CurrencyCode | null {
  return null;
}

export function setStoredCurrency(code: CurrencyCode): void {
  cached = code;
  writeJSON(STORAGE_KEYS.currency, code);
  emit();
}
