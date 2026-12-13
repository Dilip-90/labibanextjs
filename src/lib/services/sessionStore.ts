import { readJSON, writeJSON, removeKey, STORAGE_KEYS } from "./storage";
import { findAccount, normaliseEmail } from "./accounts";
import type { AccountProfile } from "@/types";

/*
 * The signed-in account, read through useSyncExternalStore so the first client
 * render matches the server's. Only the email is persisted; the profile is
 * looked up from the account store each time, so a profile edit in one tab is
 * reflected in another.
 */

const listeners = new Set<() => void>();

let cached: AccountProfile | null | undefined;

function read(): AccountProfile | null {
  const email = readJSON<string | null>(STORAGE_KEYS.session, null);
  if (!email) return null;
  return findAccount(email) ?? null;
}

function emit() {
  listeners.forEach((listener) => listener());
}

/** Call after any write to the account store so subscribers see the change. */
export function refreshSession(): void {
  cached = read();
  emit();
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEYS.session || event.key === STORAGE_KEYS.accounts) {
      refreshSession();
    }
  };

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getSessionSnapshot(): AccountProfile | null {
  if (cached === undefined) cached = read();
  return cached;
}

export function getSessionServerSnapshot(): AccountProfile | null {
  return null;
}

export function startSession(email: string): void {
  writeJSON(STORAGE_KEYS.session, normaliseEmail(email));
  refreshSession();
}

export function endSession(): void {
  removeKey(STORAGE_KEYS.session);
  refreshSession();
}
