import type {
  AccountProfile,
  Address,
  AuthFailure,
  AuthResult,
  SavedAddress,
} from "@/types";

/*
 * Customer accounts, held in the shop's database.
 *
 * Nothing here touches browser storage and nothing here handles a password
 * beyond posting it once, over the storefront's own endpoint, to be checked.
 * The password is hashed and compared on the server; the browser is given a
 * session token it cannot read, kept in an httpOnly cookie by the route at
 * src/app/api/shop/[...path]/route.ts.
 */

export const MIN_PASSWORD_LENGTH = 8;

/** Where the storefront's own account endpoints live. */
const SHOP_API = "/api/shop";

export const normaliseEmail = (email: string) => email.trim().toLowerCase();

/* ---------- Transport ---------- */

type ApiError = { message?: string; status?: number; details?: { reason?: string } };

type ApiReply<T> = { data?: T; error?: ApiError };

/**
 * One request to the shop. Never throws for an answered request: a failure
 * comes back as `{ ok: false }` with the reason, because every caller here is
 * driving a form that has to show something useful.
 */
async function call<T>(
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<{ ok: true; data: T } | { ok: false; status: number; reason: AuthFailure; message: string }> {
  let response: Response;

  try {
    response = await fetch(`${SHOP_API}/${path}`, {
      method: init.method ?? "GET",
      headers: init.body === undefined ? { Accept: "application/json" } : {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch {
    return {
      ok: false,
      status: 0,
      reason: "unavailable",
      message: "The shop could not be reached.",
    };
  }

  let payload: ApiReply<T> = {};

  try {
    payload = (await response.json()) as ApiReply<T>;
  } catch {
    /* An empty or unreadable body is handled by the status check below. */
  }

  if (!response.ok || payload.data === undefined) {
    return {
      ok: false,
      status: response.status,
      reason: failureReason(response.status, payload.error),
      message: payload.error?.message ?? "That did not work.",
    };
  }

  return { ok: true, data: payload.data };
}

/** Maps an HTTP answer onto the reasons the account screens already handle. */
function failureReason(status: number, error?: ApiError): AuthFailure {
  const reason = error?.details?.reason;

  if (reason === "email-taken") return "email-taken";
  if (reason === "weak-password") return "weak-password";

  /*
   * The API answers a wrong password and an unknown email identically, on
   * purpose: otherwise anyone could test which addresses have an account.
   */
  if (status === 401) return "wrong-password";
  if (status === 409) return "email-taken";
  if (status === 422) return "weak-password";
  if (status === 404) return "not-found";

  return "unavailable";
}

/* ---------- Registration and sign-in ---------- */

export async function register(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthResult> {
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: "weak-password" };
  }

  const result = await call<{ account: AccountProfile }>("auth/register", {
    method: "POST",
    body: { ...input, email: normaliseEmail(input.email) },
  });

  return result.ok
    ? { ok: true, account: result.data.account }
    : { ok: false, reason: result.reason };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const result = await call<{ account: AccountProfile }>("auth/login", {
    method: "POST",
    body: { email: normaliseEmail(email), password },
  });

  return result.ok
    ? { ok: true, account: result.data.account }
    : { ok: false, reason: result.reason };
}

export async function signOut(): Promise<void> {
  await call<{ signedOut: boolean }>("auth/logout", { method: "POST" });
}

/** The signed-in account, or null when the session has gone. */
export async function fetchAccount(): Promise<AccountProfile | null> {
  /* Null when nobody is signed in: see the `auth/me` short-circuit in the
     proxy, which answers that case without asking the API. */
  const result = await call<{ account: AccountProfile | null }>("auth/me");

  return result.ok ? result.data.account : null;
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<AuthResult> {
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: "weak-password" };
  }

  const result = await call<{ changed: boolean }>("auth/password", {
    method: "POST",
    body: { currentPassword, newPassword },
  });

  if (!result.ok) return { ok: false, reason: result.reason };

  const account = await fetchAccount();

  return account
    ? { ok: true, account }
    : { ok: false, reason: "unavailable" };
}

/* ---------- Profile ---------- */

export async function updateProfile(patch: {
  firstName: string;
  lastName: string;
  phone: string;
}): Promise<AccountProfile | undefined> {
  const result = await call<{ account: AccountProfile }>("account/profile", {
    method: "PATCH",
    body: patch,
  });

  return result.ok ? result.data.account : undefined;
}

/* ---------- Address book ---------- */

export type AddressInput = Omit<SavedAddress, "id" | "isDefault"> & {
  isDefault?: boolean;
};

export async function saveAddress(
  input: AddressInput,
  id?: string,
): Promise<SavedAddress[] | undefined> {
  const result = await call<SavedAddress[]>(
    id ? `account/addresses/${encodeURIComponent(id)}` : "account/addresses",
    { method: id ? "PATCH" : "POST", body: input },
  );

  return result.ok ? result.data : undefined;
}

export async function deleteAddress(id: string): Promise<SavedAddress[] | undefined> {
  const result = await call<SavedAddress[]>(`account/addresses/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  return result.ok ? result.data : undefined;
}

export async function setDefaultAddress(id: string): Promise<SavedAddress[] | undefined> {
  const result = await call<SavedAddress[]>(
    `account/addresses/${encodeURIComponent(id)}/default`,
    { method: "POST" },
  );

  return result.ok ? result.data : undefined;
}

/* ---------- Login history ---------- */

export type LoginEvent = {
  id: string;
  event: "register" | "login" | "logout" | "password-change" | "password-reset";
  outcome: "success" | "failure";
  reason: string | null;
  ipAddress: string;
  userAgent: string;
  at: string;
};

/** The account's own sign-in record, newest first. */
export async function fetchLoginHistory(limit = 20): Promise<LoginEvent[]> {
  const result = await call<LoginEvent[]>(`account/login-history?limit=${limit}`);

  return result.ok ? result.data : [];
}

/* ---------- Helpers the views use ---------- */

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
