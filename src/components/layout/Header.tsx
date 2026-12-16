"use client";

import { Heart, PhoneCall, Scale, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import HeaderSearch from "@/components/layout/HeaderSearch";
import { LanguageSwitcher } from "@/components/layout/Switchers";
import TodayOfferLink from "@/components/layout/TodayOfferLink";
import MobileMenu from "@/components/layout/MobileMenu";
import { primaryNav } from "@/data/navigation";
import { useI18n } from "@/i18n/LocaleProvider";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/*
 * Three rows.
 *
 *   1  language, currency and the account link, on the trailing edge
 *   2  the brand mark, the search bar, and the shortcuts
 *   3  the main menu
 *
 * Rows shrink on scroll but are never collapsed or clipped, because rows 1 and
 * 2 both open menus that hang below them; a collapsing height would cut those
 * off. Below `lg` rows 1 and 3 move into the slide-out menu and the search bar
 * takes a line of its own beneath the mark.
 */
export default function Header() {
  const { t, path } = useI18n();
  const { signedIn } = useAuth();
  const { itemCount, wishlistCount, compareCount, hydrated, setCartOpen } =
    useStore();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (to: string) => {
    const full = path(to);
    if (to === "/") return pathname === full;
    return pathname === full || pathname.startsWith(`${full}/`);
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full bg-ivory transition-shadow duration-400 ease-premium",
          scrolled && "shadow-subtle",
        )}
      >
        {/* 1 — utility row, on the brand gold */}
        <div className="hidden bg-gold-500 text-ink-900 lg:block">
          <div className="container-lx">
            <div
              className={cn(
                "flex items-center justify-end gap-5 transition-all duration-400 ease-premium",
                scrolled ? "h-9" : "h-10",
              )}
            >
              <LanguageSwitcher onBrand />
              <span className="h-4 w-px bg-ink-900/25" aria-hidden />
              <Link
                href={path(signedIn ? "/account" : "/login")}
                className="util-link flex items-center gap-2 text-ink-900/85 hover:text-ink-900"
              >
                <UserRound className="h-4 w-4" aria-hidden />
                {signedIn ? t.nav.account : t.nav.login}
              </Link>
            </div>
          </div>
        </div>

        {/* 2 — mark, search, shortcuts */}
        <div className="border-b border-ink-100 bg-ivory">
          <div className="container-lx">
            <div
              className={cn(
                "flex items-center gap-4 transition-all duration-400 ease-premium lg:gap-10",
                /* Tall enough to clear the mark with air around it: the row
                   has to grow with the logo or the two would touch. */
                scrolled ? "h-[74px] lg:h-[84px]" : "h-[84px] lg:h-[104px]",
              )}
            >
              <IconButton
                label={t.nav.openMenu}
                onClick={() => setMenuOpen(true)}
                className="-ms-2 shrink-0 lg:hidden"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              </IconButton>

              {/* The mark and the shortcuts each take an equal share of the
                  row from `lg` up, which is what leaves the search bar sitting
                  centred between them rather than pushed against the logo. */}
              <div className="shrink-0 lg:flex-1">
                <Logo size={scrolled ? 68 : 86} sizeSm={scrolled ? 54 : 64} priority />
              </div>

              <HeaderSearch className="hidden min-w-0 flex-1 lg:block lg:min-w-[26rem] lg:max-w-[34rem]" />

              <div className="flex min-w-0 flex-1 items-center justify-end gap-1 lg:gap-2">
                <a
                  href={`tel:${site.phone.replace(/\s/g, "")}`}
                  className="hidden shrink-0 items-center gap-2.5 text-ink-800 transition-colors hover:text-gold-700 xl:flex"
                >
                  <PhoneCall className="h-5 w-5 shrink-0 text-gold-600" aria-hidden />
                  <span className="leading-tight">
                    <span className="block text-[0.8rem] text-ink-500">
                      {t.nav.liveChat}
                    </span>
                    <span className="block font-label text-[0.92rem] font-semibold" dir="ltr">
                      {site.phone}
                    </span>
                  </span>
                </a>

                <IconButton
                  label={signedIn ? t.nav.account : t.nav.login}
                  href={path(signedIn ? "/account" : "/login")}
                >
                  <UserRound className="h-[1.15rem] w-[1.15rem]" aria-hidden />
                </IconButton>

                <IconButton
                  label={t.nav.compare}
                  href={path("/compare")}
                  count={hydrated ? compareCount : 0}
                >
                  <Scale className="h-[1.15rem] w-[1.15rem]" aria-hidden />
                </IconButton>

                <IconButton
                  label={t.nav.wishlist}
                  href={path("/wishlist")}
                  count={hydrated ? wishlistCount : 0}
                >
                  <Heart className="h-[1.15rem] w-[1.15rem]" aria-hidden />
                </IconButton>

                {/* Icon only, like the two beside it: the count bubble says
                    what the word used to. */}
                <IconButton
                  label={t.cart.openCart}
                  onClick={() => setCartOpen(true)}
                  count={hydrated ? itemCount : 0}
                >
                  <ShoppingBag className="h-[1.15rem] w-[1.15rem]" aria-hidden />
                </IconButton>
              </div>
            </div>

            {/* The search bar gets its own line where the row cannot hold it. */}
            <HeaderSearch className="pb-3 lg:hidden" />
          </div>
        </div>

        {/* 3 — main menu */}
        <div className="hidden border-b border-ink-100 bg-ivory lg:block">
          <div className="container-lx">
            <nav
              aria-label={t.nav.menu}
              className={cn(
                "flex items-center transition-all duration-400 ease-premium",
                scrolled ? "h-11" : "h-12",
              )}
            >
              {/* The main links stay centred in the row; the offer link is
                  pushed to the trailing edge by the spacer that balances it. */}
              <span className="flex-1" aria-hidden />

              <span className="flex items-center justify-center gap-8 xl:gap-12">
                {primaryNav.map((item) => (
                  <Link
                    key={item.path}
                    href={path(item.path)}
                    className="nav-link"
                    data-active={isActive(item.path)}
                  >
                    {t.nav[item.labelKey]}
                  </Link>
                ))}
              </span>

              <span className="flex flex-1 justify-end">
                <TodayOfferLink className="nav-link text-gold-700 hover:text-ink-900" />
              </span>
            </nav>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}

/** A 44px tap target with an optional count bubble, as link or button. */
function IconButton({
  label,
  href,
  onClick,
  count = 0,
  className,
  children,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  count?: number;
  className?: string;
  children: ReactNode;
}) {
  const base = cn(
    "relative grid h-11 w-11 shrink-0 place-items-center rounded-xs text-ink-800 transition-colors duration-250 hover:bg-gold-50 hover:text-gold-700",
    className,
  );

  const inner = (
    <>
      {children}
      {count > 0 && (
        <span className="absolute end-0.5 top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-gold-500 px-1 font-label text-[0.7rem] font-bold tabular-nums text-ink-900">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} aria-label={label} className={base}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={label} className={base}>
      {inner}
    </button>
  );
}
