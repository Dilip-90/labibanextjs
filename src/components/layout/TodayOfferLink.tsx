"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { useI18n } from "@/i18n/LocaleProvider";

/** The id the Special Offers section carries on the home page. */
export const SPECIAL_OFFERS_ID = "special-offers";

/*
 * Jumps to the Special Offers section. On the home page it scrolls there
 * smoothly instead of letting the browser snap; anywhere else it is an
 * ordinary link home and the hash does the work on arrival.
 *
 * The section's own `scroll-mt` keeps its heading clear of the sticky header,
 * so both routes land in the same place.
 */
export default function TodayOfferLink({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const { t, path } = useI18n();
  const pathname = usePathname();
  const home = path("/");
  const isHome = pathname === home || pathname === `${home}/`;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.();

    if (!isHome || event.metaKey || event.ctrlKey || event.shiftKey) return;

    const target = document.getElementById(SPECIAL_OFFERS_ID);
    if (!target) return;

    event.preventDefault();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });

    /* Keep the address bar honest without triggering a second jump. */
    window.history.replaceState(null, "", `#${SPECIAL_OFFERS_ID}`);
  };

  return (
    <Link
      href={`${home}#${SPECIAL_OFFERS_ID}`}
      onClick={handleClick}
      className={className ?? "nav-link"}
    >
      {t.nav.todayOffer}
    </Link>
  );
}
