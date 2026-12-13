"use client";

import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Search, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { CurrencySwitcher, LanguageSwitcher } from "@/components/layout/Switchers";
import MobileMenu from "@/components/layout/MobileMenu";
import SearchOverlay from "@/components/layout/SearchOverlay";
import { primaryNav } from "@/data/navigation";
import { getCategories } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import type { NavItem } from "@/types";
import { cn } from "@/lib/utils";

const categories = getCategories();

/*
 * One bar at every width: the brand mark on the leading edge, the navigation
 * centred, and the utilities — language, currency and the icon row — on the
 * trailing edge.
 *
 * The three tracks are 1fr / auto / 1fr so the navigation sits at the centre of
 * the header rather than the centre of whatever space is left over. The side
 * tracks keep their automatic minimum, so on a narrow desktop they push rather
 * than overflow, and the row packs instead of breaking.
 *
 * The full bar appears at `xl`, not `lg`. Measured against the label face, six
 * items plus two switchers and four icons need about 1020px in English, 1050px
 * in Bengali and 1060px in Arabic — the Arabic row does not fit a 1024px
 * viewport at all, and the others clear it by single digits. Below `xl` the
 * navigation and the switchers move into the slide-out menu together, so
 * nothing becomes unreachable at any width.
 */
const NAV_SPLIT = Math.ceil(primaryNav.length / 2);

export default function Header() {
  const { t, locale, path } = useI18n();
  const { signedIn } = useAuth();
  const { itemCount, wishlistCount, hydrated, setCartOpen } = useStore();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState<string | null>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenDrop(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const openWithDelay = (key: string) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpenDrop(key);
  };

  const closeWithDelay = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenDrop(null), 140);
  };

  const isActive = (to: string) => {
    const full = path(to);
    if (to === "/") return pathname === full;
    return pathname === full || pathname.startsWith(`${full}/`);
  };

  const renderNavItem = (item: NavItem, index: number) => {
    const category = item.categorySlug
      ? categories.find((c) => c.slug === item.categorySlug)
      : undefined;

    if (!category) {
      return (
        <Link
          key={item.path}
          href={path(item.path)}
          className="nav-link"
          data-active={isActive(item.path)}
        >
          {t.nav[item.labelKey]}
        </Link>
      );
    }

    const open = openDrop === category.slug;
    // Panels on the leading half of the row hang from their link; those on the
    // trailing half are pulled back so they never run off the edge.
    const fromStart = index < NAV_SPLIT;

    return (
      <div
        key={item.path}
        className="relative"
        onMouseEnter={() => openWithDelay(category.slug)}
        onMouseLeave={closeWithDelay}
      >
        <Link
          href={path(item.path)}
          className="nav-link"
          data-active={isActive(item.path)}
          aria-expanded={open}
          onFocus={() => openWithDelay(category.slug)}
        >
          {t.nav[item.labelKey]}
        </Link>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "absolute top-[calc(100%+1.25rem)] z-50 w-72 overflow-hidden rounded-card border border-ink-100 bg-white p-2 shadow-lift",
                fromStart ? "start-0" : "end-0",
              )}
            >
              <Link
                href={path(`/category/${category.slug}`)}
                onClick={() => setOpenDrop(null)}
                className="block rounded-xs px-4 py-3 font-label text-[0.8rem] font-semibold uppercase tracking-wider2 text-gold-700 transition-colors hover:bg-gold-50"
              >
                {t.nav.viewAll}
              </Link>
              <div className="my-1 h-px bg-ink-100" />
              {category.subcategories.map((sub) => (
                <Link
                  key={sub.slug}
                  href={path(`/category/${category.slug}/${sub.slug}`)}
                  onClick={() => setOpenDrop(null)}
                  className="block rounded-xs px-4 py-2.5 text-[0.975rem] text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                >
                  {sub.name[locale]}
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b bg-ivory/95 backdrop-blur transition-all duration-400 ease-premium",
          scrolled ? "border-ink-100 shadow-subtle" : "border-transparent",
        )}
      >
        <div className="container-lx">
          <div
            className={cn(
              "grid grid-cols-[auto_1fr_auto] items-center gap-3 transition-all duration-400 ease-premium sm:gap-5 xl:grid-cols-[1fr_auto_1fr] xl:gap-10",
              scrolled ? "h-[68px] xl:h-[78px]" : "h-[76px] xl:h-[96px]",
            )}
          >
            {/* Leading edge: the brand mark */}
            <div className="flex min-w-0 items-center justify-start">
              <Logo
                size={scrolled ? 60 : 76}
                sizeSm={scrolled ? 46 : 54}
                priority
              />
            </div>

            {/* Centre: the navigation, on a desktop */}
            <nav
              aria-label={t.nav.menu}
              className="hidden items-center justify-center xl:flex xl:gap-8"
            >
              {primaryNav.map(renderNavItem)}
            </nav>

            {/* Trailing edge: switchers and the icon row */}
            <div className="flex min-w-0 items-center justify-end gap-0.5 sm:gap-1 xl:gap-4">
              <div className="hidden items-center gap-4 xl:flex">
                <LanguageSwitcher />
                <CurrencySwitcher />
                <span className="h-4 w-px bg-ink-100" aria-hidden />
              </div>

              <IconButton label={t.nav.search} onClick={() => setSearchOpen(true)}>
                <Search className="h-[1.15rem] w-[1.15rem]" aria-hidden />
              </IconButton>

              <IconButton
                label={signedIn ? t.nav.account : t.nav.login}
                href={path(signedIn ? "/account" : "/login")}
                /* Below 400px the row would crowd the mark; the slide-out menu
                   carries the same link. */
                className="max-[399px]:hidden"
              >
                <UserRound className="h-[1.15rem] w-[1.15rem]" aria-hidden />
              </IconButton>

              <IconButton
                label={t.nav.wishlist}
                href={path("/wishlist")}
                count={hydrated ? wishlistCount : 0}
              >
                <Heart className="h-[1.15rem] w-[1.15rem]" aria-hidden />
              </IconButton>

              <IconButton
                label={t.cart.openCart}
                onClick={() => setCartOpen(true)}
                count={hydrated ? itemCount : 0}
              >
                <ShoppingBag className="h-[1.15rem] w-[1.15rem]" aria-hidden />
              </IconButton>

              <IconButton
                label={t.nav.openMenu}
                onClick={() => setMenuOpen(true)}
                className="-me-2 xl:hidden"
              >
                <Menu className="h-6 w-6" aria-hidden />
              </IconButton>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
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
      {count > 0 && <Count value={count} />}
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

function Count({ value }: { value: number }) {
  return (
    <span className="absolute end-0.5 top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-gold-500 px-1 font-label text-[0.7rem] font-bold tabular-nums text-ink-900">
      {value > 99 ? "99+" : value}
    </span>
  );
}
