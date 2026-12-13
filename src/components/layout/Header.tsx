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
import { FREE_SHIPPING_THRESHOLD } from "@/lib/services/orders";
import { useI18n } from "@/i18n/LocaleProvider";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import type { NavItem } from "@/types";
import { cn } from "@/lib/utils";

const categories = getCategories();

/* The desktop menu runs the navigation either side of the centred brand mark. */
const NAV_SPLIT = Math.ceil(primaryNav.length / 2);
const navStart = primaryNav.slice(0, NAV_SPLIT);
const navEnd = primaryNav.slice(NAV_SPLIT);

export default function Header() {
  const { t, locale, path, money, f } = useI18n();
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

  const renderNavItem = (item: NavItem) => {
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
              className="absolute start-1/2 top-[calc(100%+1.1rem)] z-50 w-72 -translate-x-1/2 overflow-hidden rounded-card border border-ink-100 bg-white p-2 shadow-lift"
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

  /* Search, account, wishlist and bag. They sit in the utility strip on a
     desktop and in the main bar on a phone, so they are built once. */
  const actions = (
    <>
      <IconButton label={t.nav.search} onClick={() => setSearchOpen(true)}>
        <Search className="h-[1.15rem] w-[1.15rem]" aria-hidden />
      </IconButton>

      <IconButton
        label={signedIn ? t.nav.account : t.nav.login}
        href={path(signedIn ? "/account" : "/login")}
        /* Below 380px the row would crowd the mark; the mobile menu carries
           the same link, so this is the one that gives way. */
        className="max-[379px]:hidden lg:grid"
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
    </>
  );

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b bg-ivory/95 backdrop-blur transition-all duration-400 ease-premium",
          scrolled ? "border-ink-100 shadow-subtle" : "border-transparent",
        )}
      >
        {/* Utility strip. Language, currency and the icon row live here so the
            main bar can carry nothing but navigation and the brand mark. */}
        <div
          className={cn(
            "hidden overflow-hidden border-b border-ink-100/70 bg-white/60 transition-all duration-400 ease-premium lg:block",
            scrolled ? "max-h-0 border-b-0 opacity-0" : "max-h-14 opacity-100",
          )}
        >
          <div className="container-lx">
            <div className="flex h-11 items-center justify-between gap-6">
              <p className="truncate text-[0.85rem] text-ink-600">
                {hydrated
                  ? f(t.cart.freeShippingNote, {
                      amount: money(FREE_SHIPPING_THRESHOLD),
                    })
                  : null}
              </p>

              <div className="flex items-center gap-5">
                <LanguageSwitcher />
                <CurrencySwitcher />
                <span className="h-4 w-px bg-ink-100" aria-hidden />
                <div className="flex items-center gap-1">{actions}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main bar */}
        <div className="container-lx">
          <div
            className={cn(
              "grid grid-cols-[1fr_auto_1fr] items-center gap-2 transition-all duration-400 ease-premium sm:gap-4 lg:gap-8",
              scrolled ? "h-[72px] lg:h-[86px]" : "h-[76px] lg:h-[110px]",
            )}
          >
            {/* Left: menu button on a phone, half the navigation on a desktop */}
            <div className="flex min-w-0 items-center justify-start lg:justify-end lg:gap-7">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={t.nav.openMenu}
                className="-ms-2 grid h-12 w-12 place-items-center rounded-xs text-ink-800 transition-colors hover:text-gold-700 lg:hidden"
              >
                <Menu className="h-6 w-6" aria-hidden />
              </button>
              <nav
                aria-label={t.nav.menu}
                className="hidden items-center gap-7 lg:flex"
              >
                {navStart.map(renderNavItem)}
              </nav>
            </div>

            {/* Centre: the brand mark */}
            <div className="flex items-center justify-center">
              <Logo
                size={scrolled ? 64 : 88}
                sizeSm={scrolled ? 48 : 56}
                halo
                priority
              />
            </div>

            {/* Right: icon row on a phone, the rest of the navigation on a desktop */}
            <div className="flex min-w-0 items-center justify-end gap-0.5 sm:gap-1 lg:justify-start lg:gap-7">
              <nav
                aria-label={t.nav.menu}
                className="hidden items-center gap-7 lg:flex"
              >
                {navEnd.map(renderNavItem)}
              </nav>
              <div className="flex items-center gap-0.5 sm:gap-1 lg:hidden">
                {actions}
              </div>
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
    "relative grid h-11 w-11 place-items-center rounded-xs text-ink-800 transition-colors duration-250 hover:bg-gold-50 hover:text-gold-700",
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
