"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import {
  changePassword as changeAccountPassword,
  deleteAddress as removeAccountAddress,
  register as registerAccount,
  resetPassword as resetAccountPassword,
  saveAddress as saveAccountAddress,
  setDefaultAddress as setAccountDefaultAddress,
  signIn as signInAccount,
  updateProfile as updateAccountProfile,
  type AddressInput,
} from "@/lib/services/accounts";
import {
  endSession,
  getSessionServerSnapshot,
  getSessionSnapshot,
  refreshSession,
  startSession,
  subscribeSession,
} from "@/lib/services/sessionStore";
import type { AccountProfile, AuthResult } from "@/types";

/*
 * Session state for the storefront demonstration. The account itself lives in
 * browser storage (see lib/services/accounts.ts); this provider exposes it to
 * the tree and keeps every write funnelled through one place.
 */

interface AuthValue {
  /** False until hydration finishes, so counts and names never flash. */
  ready: boolean;
  account: AccountProfile | null;
  signedIn: boolean;

  signIn: (email: string, password: string) => Promise<AuthResult>;
  register: (input: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<AuthResult>;
  signOut: () => void;

  changePassword: (current: string, next: string) => Promise<AuthResult>;
  resetPassword: (email: string, next: string) => Promise<AuthResult>;

  updateProfile: (patch: {
    firstName: string;
    lastName: string;
    phone: string;
  }) => boolean;

  saveAddress: (input: AddressInput, id?: string) => boolean;
  deleteAddress: (id: string) => boolean;
  setDefaultAddress: (id: string) => boolean;
}

const AuthContext = createContext<AuthValue | null>(null);

const readySubscribe = () => () => {};
const readyClient = () => true;
const readyServer = () => false;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const ready = useSyncExternalStore(readySubscribe, readyClient, readyServer);
  const account = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getSessionServerSnapshot,
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await signInAccount(email, password);
    if (result.ok) startSession(result.account.email);
    return result;
  }, []);

  const register = useCallback(
    async (input: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      password: string;
    }) => {
      const result = await registerAccount(input);
      if (result.ok) startSession(result.account.email);
      return result;
    },
    [],
  );

  const signOut = useCallback(() => endSession(), []);

  const changePassword = useCallback(
    async (current: string, next: string): Promise<AuthResult> => {
      if (!account) return { ok: false, reason: "not-found" };
      return changeAccountPassword(account.email, current, next);
    },
    [account],
  );

  const resetPassword = useCallback(
    (email: string, next: string) => resetAccountPassword(email, next),
    [],
  );

  const updateProfile = useCallback(
    (patch: { firstName: string; lastName: string; phone: string }) => {
      if (!account) return false;
      const updated = updateAccountProfile(account.email, patch);
      refreshSession();
      return !!updated;
    },
    [account],
  );

  const saveAddress = useCallback(
    (input: AddressInput, id?: string) => {
      if (!account) return false;
      const updated = saveAccountAddress(account.email, input, id);
      refreshSession();
      return !!updated;
    },
    [account],
  );

  const deleteAddress = useCallback(
    (id: string) => {
      if (!account) return false;
      const updated = removeAccountAddress(account.email, id);
      refreshSession();
      return !!updated;
    },
    [account],
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      if (!account) return false;
      const updated = setAccountDefaultAddress(account.email, id);
      refreshSession();
      return !!updated;
    },
    [account],
  );

  const value = useMemo<AuthValue>(
    () => ({
      ready,
      account,
      signedIn: ready && !!account,
      signIn,
      register,
      signOut,
      changePassword,
      resetPassword,
      updateProfile,
      saveAddress,
      deleteAddress,
      setDefaultAddress,
    }),
    [
      ready,
      account,
      signIn,
      register,
      signOut,
      changePassword,
      resetPassword,
      updateProfile,
      saveAddress,
      deleteAddress,
      setDefaultAddress,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
