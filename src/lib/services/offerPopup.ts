/*
 * Whether the offer popup should appear, and remembering that it has.
 *
 * Two records, deliberately in different places:
 *
 *   sessionStorage  "seen"  -> dismissed, so not again for the rest of this visit
 *   localStorage    "never" -> asked not to see it again, so not again on this browser
 *
 * Both are kept per person rather than per browser. A shop computer or a
 * shared laptop has more than one person on it, and someone who has asked to
 * be left alone should not silence the offer for the next customer. The
 * signed-in email keys the record; everyone browsing without an account shares
 * the guest key, which is as far as they can be told apart with no account to
 * go by.
 *
 * Every read and write is guarded. A browser with storage refused throws on
 * access rather than returning null, and a popup is not worth an error.
 */

const KEY = "labiba.offer-popup.v1";

function keyFor(email: string | null | undefined): string {
  return `${KEY}:${email ? email.trim().toLowerCase() : "guest"}`;
}

/** Asked not to see it again on this browser. */
function silenced(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "never";
  } catch {
    return false;
  }
}

/** Already shown once in this tab. */
function seenThisVisit(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === "seen";
  } catch {
    /* Without storage it cannot be remembered, so the delay is the only guard. */
    return false;
  }
}

export function offerPopupKey(email: string | null | undefined): string {
  return keyFor(email);
}

export function canShowOfferPopup(key: string): boolean {
  return !silenced(key) && !seenThisVisit(key);
}

/** Records that it has been shown, and optionally that it should not return. */
export function rememberOfferPopup(key: string, forever: boolean): void {
  try {
    window.sessionStorage.setItem(key, "seen");
    if (forever) window.localStorage.setItem(key, "never");
  } catch {
    /* Nothing to do: it will simply appear again on the next visit. */
  }
}

/*
 * Signing up to the newsletter also stops the offer popup, for that person
 * only. Someone who has just handed over an address has already said yes to
 * being told about offers, so interrupting them with the same invitation would
 * be asking twice.
 *
 * Two records are written: the address they typed, and whoever is viewing.
 * The address is what carries the preference forward if they sign in later
 * under it; the viewer record is what stops the popup for the person actually
 * sitting there now, which with nobody signed in is the guest record — the
 * most that can be told apart when there is no account to go by.
 */
export function silenceOfferPopupFor(
  email: string,
  accountEmail?: string | null,
): void {
  rememberOfferPopup(keyFor(email), true);
  rememberOfferPopup(keyFor(accountEmail ?? null), true);
}
