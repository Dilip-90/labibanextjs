import type { AccountProfile } from "@/types";

import { fetchAccount } from "./accounts";

/*
 * The signed-in account, read through useSyncExternalStore so the first client
 * render matches the server's.
 *
 * The session itself is an httpOnly cookie the browser cannot read, so the
 * account is asked for once — from the storefront's own endpoint — when the
 * first component subscribes. The answer is written into this module store and
 * subscribers are told, which keeps the fetch out of an effect and out of
 * component state.
 */

const listeners = new Set<() => void>();

let account: AccountProfile | null = null;
let loaded = false;
let loading: Promise<void> | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

/** Asks the server who is signed in. Runs once unless something invalidates it. */
function load(): Promise<void> {
  loading ??= fetchAccount()
    .then((profile) => {
      account = profile;
      loaded = true;
    })
    .catch(() => {
      account = null;
      loaded = true;
    })
    .finally(() => {
      loading = null;
      emit();
    });

  return loading;
}

/** Replaces the account after a sign-in, a profile edit or a sign-out. */
export function setSessionAccount(next: AccountProfile | null): void {
  account = next;
  loaded = true;
  emit();
}

/** Re-reads the account from the server, for example after a password change. */
export function refreshSession(): Promise<void> {
  loaded = false;

  return load();
}

/** True once the first answer is in, so the UI can hold off until then. */
export function isSessionLoaded(): boolean {
  return loaded;
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);

  if (!loaded && loading === null) {
    void load();
  }

  /*
   * Another tab signing in or out changes the cookie, which this tab cannot
   * see. A tab coming back into focus re-reads instead, so the two do not
   * drift apart for long.
   */
  const onFocus = () => {
    void refreshSession();
  };

  window.addEventListener("focus", onFocus);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("focus", onFocus);
  };
}

export function getSessionSnapshot(): AccountProfile | null {
  return account;
}

export function getSessionServerSnapshot(): AccountProfile | null {
  return null;
}

/** Subscribers for the "have we heard back yet" flag. */
export function subscribeLoaded(listener: () => void): () => void {
  return subscribeSession(listener);
}

export const getLoadedSnapshot = (): boolean => loaded;
export const getLoadedServerSnapshot = (): boolean => false;
