/*
 * Where a visitor was heading before they were asked to sign in.
 *
 * The value arrives in a query string, so it is attacker-controlled: only a
 * path within this site is ever accepted. Anything else — an absolute URL, a
 * protocol-relative `//evil.test`, a backslash that some browsers normalise
 * into a slash — is discarded and the caller falls back to its own default.
 * Without that check the sign-in page would forward visitors anywhere.
 */

/** The query parameter that carries it. */
export const RETURN_TO = "next";

/** The parameter, ready to append, for a page that wants the visitor back. */
export function returnToQuery(target: string): string {
  return `?${RETURN_TO}=${encodeURIComponent(target)}`;
}

/** The target if it is a path on this site, otherwise null. */
export function internalPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/")) return null;
  if (value.startsWith("//") || value.startsWith("/\\")) return null;
  return value;
}
