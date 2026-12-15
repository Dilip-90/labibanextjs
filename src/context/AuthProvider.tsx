"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import {
  changePassword as changeAccountPassword,
  deleteAddress as removeAccountAddress,
  register as registerAccount,
  saveAddress as saveAccountAddress,
  setDefaultAddress as setAccountDefaultAddress,
  signIn as signInAccount,
  signOut as signOutAccount,
  updateProfile as updateAccountProfile,
  type AddressInput,
} from "@/lib/services/accounts";
import { clearOrders } from "@/lib/services/orderStore";
import {
  getLoadedServerSnapshot,
  getLoadedSnapshot,
  getSessionServerSnapshot,
  getSessionSnapshot,
  setSessionAccount,
  subscribeLoaded,
  subscribeSession,
} from "@/lib/services/sessionStore";
import type { AccountProfile, AuthResult, SavedAddress } from "@/types";

/*
 * Session state for the storefront.
 *
 * The account lives in the shop's database and the session is an httpOnly
 * cookie, so nothing here can read or forge a sign-in. Every write goes
 * through one place, and the store is updated from what the server answers
 * rather than from what the form said.
 */

interface AuthValue {
  /** False until the server has said who is signed in, so names never flash. */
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
  signOut: () => Promise<void>;

  changePassword: (current: string, next: string) => Promise<AuthResult>;

  updateProfile: (patch: {
    firstName: string;
    lastName: string;
    phone: string;
  }) => Promise<boolean>;

  saveAddress: (input: AddressInput, id?: string) => Promise<boolean>;
  deleteAddress: (id: string) => Promise<boolean>;
  setDefaultAddress: (id: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const ready = useSyncExternalStore(
    subscribeLoaded,
    getLoadedSnapshot,
    getLoadedServerSnapshot,
  );
  const account = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getSessionServerSnapshot,
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await signInAccount(email, password);
    if (result.ok) setSessionAccount(result.account);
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
      if (result.ok) setSessionAccount(result.account);
      return result;
    },
    [],
  );

  const signOut = useCallback(async () => {
    await signOutAccount();
    setSessionAccount(null);
    /* Drop the previous customer's orders so the next one starts clean. */
    clearOrders();
  }, []);

  const changePassword = useCallback(
    async (current: string, next: string): Promise<AuthResult> => {
      if (!account) return { ok: false, reason: "not-found" };

      const result = await changeAccountPassword(current, next);
      if (result.ok) setSessionAccount(result.account);
      return result;
    },
    [account],
  );

  const updateProfile = useCallback(
    async (patch: { firstName: string; lastName: string; phone: string }) => {
      if (!account) return false;

      const updated = await updateAccountProfile(patch);
      if (updated) setSessionAccount(updated);
      return !!updated;
    },
    [account],
  );

  /** Writes the address book back onto the account the store already holds. */
  const applyAddresses = useCallback(
    (addresses: SavedAddress[] | undefined) => {
      if (!addresses || !account) return false;

      setSessionAccount({ ...account, addresses });
      return true;
    },
    [account],
  );

  const saveAddress = useCallback(
    async (input: AddressInput, id?: string) => {
      if (!account) return false;
      return applyAddresses(await saveAccountAddress(input, id));
    },
    [account, applyAddresses],
  );

  const deleteAddress = useCallback(
    async (id: string) => {
      if (!account) return false;
      return applyAddresses(await removeAccountAddress(id));
    },
    [account, applyAddresses],
  );

  const setDefaultAddress = useCallback(
    async (id: string) => {
      if (!account) return false;
      return applyAddresses(await setAccountDefaultAddress(id));
    },
    [account, applyAddresses],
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
