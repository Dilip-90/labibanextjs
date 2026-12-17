/*
 * Whether the pages that belong to a customer — the wishlist, the comparison
 * and checkout — are kept behind a sign-in.
 *
 * It is off for the time being. The published demonstration has no PHP API
 * behind it, so nobody can register or sign in there, and with the gates on
 * those three pages could only ever show a sign-in prompt: the layouts would
 * be unreachable for the very people the demonstration is for.
 *
 * Nothing else changes. Registration, sign-in, the session cookie, the
 * account area and the order flow all work exactly as they did; a customer
 * who does sign in gets the same pages they always got. The only difference
 * is that a guest is no longer turned away at the door.
 *
 * Every gate this switches is still written out in full at its own site,
 * guarded by this flag and nothing else. Setting it back to `true` restores
 * the sign-in requirement everywhere at once, with no other edit.
 */
/* Typed as a plain boolean rather than left as the literal `false`, so the
   checker goes on reading both sides of every gate it guards and the
   requirement can be put back by editing this line alone. */
export const REQUIRE_SIGN_IN: boolean = false;
