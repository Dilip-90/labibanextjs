"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/LocaleProvider";

/** The id the Special Offers section carries on the home page. */
export const SPECIAL_OFFERS_ID = "special-offers";

/*
 * The header's route to the reduced styles.
 *
 * It used to scroll to the Special Offers section on the home page, which
 * meant the shop's offers lived halfway down another page and could not be
 * filtered or linked to on their own. They have a page now, so this is an
 * ordinary link to it; the home section remains, and sends visitors to the
 * same place through its own "View all".
 */
export default function TodayOfferLink({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const { t, path } = useI18n();

  return (
    <Link
      href={path("/offers")}
      onClick={onNavigate}
      className={className ?? "nav-link"}
    >
      {t.nav.todayOffer}
    </Link>
  );
}
