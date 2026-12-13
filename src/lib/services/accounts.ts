import { readJSON, writeJSON, STORAGE_KEYS } from "./storage";
import type {
  AccountProfile,
  Address,
  AuthResult,
  SavedAddress,
  StoredAccount,
} from "@/types";

/*
 * Customer accounts for the storefront demonstration.
 *
 * Accounts live in browser storage. Passwords are never kept in plain text:
 * only a SHA-256 digest is stored, and comparisons are made against that
 * digest. This is enough to demonstrate the sign-in journey, and it is not
 * authentication — that needs a server, a salted password hash and a session
 * the browser cannot forge.
 */

export const MIN_PASSWORD_LENGTH = 8;

/* ---------- Storage ---------- */

const readAccounts = (): StoredAccount[] =>
  readJSON<StoredAccount[]>(STORAGE_KEYS.accounts, []);

const writeAccounts = (accounts: StoredAccount[]) =>
  writeJSON(STORAGE_KEYS.accounts, accounts);

export const normaliseEmail = (email: string) => email.trim().toLowerCase();

/** Strips the digest so it never reaches component state. */
const toProfile = (account: StoredAccount): AccountProfile => {
  const { passwordDigest: _digest, ...profile } = account;
  return profile;
};

/* ---------- Password digest ---------- */

/**
 * SHA-256 via the Web Crypto API, which browsers expose only in a secure
 * context. Returns null when it is unavailable, and callers treat that as
 * "cannot sign in here" rather than falling back to something weaker.
 */
export async function digestPassword(password: string): Promise<string | null> {
  if (typeof crypto === "undefined" || !crypto.subtle) return null;
  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/* ---------- Queries ---------- */

export function findAccount(email: string): AccountProfile | undefined {
  const target = normaliseEmail(email);
  const found = readAccounts().find((a) => a.email === target);
  return found ? toProfile(found) : undefined;
}

export function accountExists(email: string): boolean {
  return !!findAccount(email);
}

/* ---------- Registration and sign-in ---------- */

export async function register(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthResult> {
  const email = normaliseEmail(input.email);

  if (input.password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: "weak-password" };
  }
  if (readAccounts().some((a) => a.email === email)) {
    return { ok: false, reason: "email-taken" };
  }

  const passwordDigest = await digestPassword(input.password);
  if (!passwordDigest) return { ok: false, reason: "unavailable" };

  const account: StoredAccount = {
    email,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    phone: input.phone.trim(),
    createdAt: new Date().toISOString(),
    addresses: [],
    passwordDigest,
  };

  writeAccounts([...readAccounts(), account]);
  return { ok: true, account: toProfile(account) };
}

export async function signIn(
  email: string,
  password: string,
): Promise<AuthResult> {
  const target = normaliseEmail(email);
  const account = readAccounts().find((a) => a.email === target);
  if (!account) return { ok: false, reason: "not-found" };

  const digest = await digestPassword(password);
  if (!digest) return { ok: false, reason: "unavailable" };
  if (digest !== account.passwordDigest) {
    return { ok: false, reason: "wrong-password" };
  }

  return { ok: true, account: toProfile(account) };
}

export async function changePassword(
  email: string,
  currentPassword: string,
  nextPassword: string,
): Promise<AuthResult> {
  if (nextPassword.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: "weak-password" };
  }

  const target = normaliseEmail(email);
  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === target);
  if (!account) return { ok: false, reason: "not-found" };

  const currentDigest = await digestPassword(currentPassword);
  const nextDigest = await digestPassword(nextPassword);
  if (!currentDigest || !nextDigest) return { ok: false, reason: "unavailable" };
  if (currentDigest !== account.passwordDigest) {
    return { ok: false, reason: "wrong-password" };
  }

  account.passwordDigest = nextDigest;
  writeAccounts(accounts);
  return { ok: true, account: toProfile(account) };
}

/**
 * Stands in for the "set a new password" step that would normally follow a
 * link emailed to the customer. No email is sent in this demonstration.
 */
export async function resetPassword(
  email: string,
  nextPassword: string,
): Promise<AuthResult> {
  if (nextPassword.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: "weak-password" };
  }

  const target = normaliseEmail(email);
  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === target);
  if (!account) return { ok: false, reason: "not-found" };

  const digest = await digestPassword(nextPassword);
  if (!digest) return { ok: false, reason: "unavailable" };

  account.passwordDigest = digest;
  writeAccounts(accounts);
  return { ok: true, account: toProfile(account) };
}

/* ---------- Profile ---------- */

export function updateProfile(
  email: string,
  patch: Pick<AccountProfile, "firstName" | "lastName" | "phone">,
): AccountProfile | undefined {
  const target = normaliseEmail(email);
  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === target);
  if (!account) return undefined;

  account.firstName = patch.firstName.trim();
  account.lastName = patch.lastName.trim();
  account.phone = patch.phone.trim();
  writeAccounts(accounts);
  return toProfile(account);
}

/* ---------- Address book ---------- */

const newAddressId = () =>
  `addr-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

export type AddressInput = Omit<SavedAddress, "id" | "isDefault"> & {
  isDefault?: boolean;
};

export function saveAddress(
  email: string,
  input: AddressInput,
  id?: string,
): AccountProfile | undefined {
  const target = normaliseEmail(email);
  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === target);
  if (!account) return undefined;

  const index = id ? account.addresses.findIndex((a) => a.id === id) : -1;
  if (id && index === -1) return toProfile(account);

  // The first address saved is the default whatever the form said, and editing
  // one keeps the flag it already had unless the form sets it.
  const makeDefault =
    input.isDefault === true ||
    account.addresses.length === 0 ||
    (index !== -1 && account.addresses[index].isDefault);

  if (index !== -1) {
    account.addresses[index] = {
      ...account.addresses[index],
      ...input,
      id: account.addresses[index].id,
      isDefault: makeDefault,
    };
  } else {
    account.addresses.push({ ...input, id: newAddressId(), isDefault: makeDefault });
  }

  if (makeDefault) {
    const keepId = id ?? account.addresses[account.addresses.length - 1].id;
    account.addresses = account.addresses.map((a) => ({
      ...a,
      isDefault: a.id === keepId,
    }));
  }

  writeAccounts(accounts);
  return toProfile(account);
}

export function deleteAddress(
  email: string,
  id: string,
): AccountProfile | undefined {
  const target = normaliseEmail(email);
  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === target);
  if (!account) return undefined;

  const removed = account.addresses.find((a) => a.id === id);
  account.addresses = account.addresses.filter((a) => a.id !== id);

  // Promote another address when the default goes.
  if (removed?.isDefault && account.addresses.length > 0) {
    account.addresses[0].isDefault = true;
  }

  writeAccounts(accounts);
  return toProfile(account);
}

export function setDefaultAddress(
  email: string,
  id: string,
): AccountProfile | undefined {
  const target = normaliseEmail(email);
  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === target);
  if (!account) return undefined;

  account.addresses = account.addresses.map((a) => ({
    ...a,
    isDefault: a.id === id,
  }));
  writeAccounts(accounts);
  return toProfile(account);
}

export const defaultAddress = (
  account: AccountProfile | null,
): SavedAddress | undefined =>
  account?.addresses.find((a) => a.isDefault) ?? account?.addresses[0];

/** The shape the checkout form expects, from a saved address. */
export const toCheckoutAddress = (saved: SavedAddress): Address => ({
  address: saved.address,
  apartment: saved.apartment,
  city: saved.city,
  state: saved.state,
  country: saved.country,
  postalCode: saved.postalCode,
});
