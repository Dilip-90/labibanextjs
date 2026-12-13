"use client";

import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Search, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { CurrencySwitcher, LanguageSwitcher } from "@/components/layout/Switchers";
import MobileMenu from "@/components/layout/MobileMenu";
import SearchOverlay from "@/components/layout/SearchOverlay";
import { primaryNav } from "@/data/navigation";
import { getCategories } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { cn } from "@/lib/utils";

const categories = getCategories();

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

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b bg-ivory/95 backdrop-blur transition-all duration-400 ease-premium",
          scrolled
            ? "border-ink-100 shadow-subtle"
            : "border-transparent",
        )}
      >
        <div className="container-lx">
          <div
            className={cn(
              "flex items-center justify-between gap-4 transition-all duration-400 ease-premium",
              scrolled ? "h-[68px]" : "h-[84px]",
            )}
          >
            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t.nav.openMenu}
              className="grid h-11 w-11 place-items-center text-ink-700 sm:h-10 sm:w-10 transition-colors hover:text-gold-600 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>

            {/* Brand */}
            <div className="flex items-center lg:flex-1">
              <Logo size={scrolled ? 42 : 52} priority />
            </div>

            {/* Desktop navigation */}
            <nav
              aria-label={t.nav.menu}
              className="hidden items-center gap-8 lg:flex"
            >
              {primaryNav.map((item) => {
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
                          className="absolute start-1/2 top-[calc(100%+1.1rem)] z-50 w-64 -translate-x-1/2 border border-ink-100 bg-white p-2 shadow-lift"
                        >
                          <Link
                            href={path(`/category/${category.slug}`)}
                            onClick={() => setOpenDrop(null)}
                            className="block px-4 py-2.5 font-label text-[0.7rem] uppercase tracking-wider2 text-gold-700 transition-colors hover:bg-gold-50"
                          >
                            {t.nav.viewAll}
                          </Link>
                          <div className="my-1 h-px bg-ink-100" />
                          {category.subcategories.map((sub) => (
                            <Link
                              key={sub.slug}
                              href={path(
                                `/category/${category.slug}/${sub.slug}`,
                              )}
                              onClick={() => setOpenDrop(null)}
                              className="block px-4 py-2.5 text-[0.9rem] text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                            >
                              {sub.name[locale]}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center justify-end gap-1 lg:flex-1 lg:gap-3">
              <div className="hidden items-center gap-4 md:flex">
                <LanguageSwitcher />
                <CurrencySwitcher />
              </div>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t.nav.search}
                className="grid h-11 w-11 place-items-center text-ink-700 sm:h-10 sm:w-10 transition-colors hover:text-gold-600"
              >
                <Search className="h-[1.1rem] w-[1.1rem]" aria-hidden />
              </button>

              <Link
                href={path(signedIn ? "/account" : "/login")}
                aria-label={signedIn ? t.nav.account : t.nav.login}
                className="grid h-11 w-11 place-items-center text-ink-700 sm:h-10 sm:w-10 transition-colors hover:text-gold-600"
              >
                <UserRound className="h-[1.1rem] w-[1.1rem]" aria-hidden />
              </Link>

              <Link
                href={path("/wishlist")}
                aria-label={t.nav.wishlist}
                className="relative grid h-11 w-11 place-items-center text-ink-700 sm:h-10 sm:w-10 transition-colors hover:text-gold-600"
              >
                <Heart className="h-[1.1rem] w-[1.1rem]" aria-hidden />
                {hydrated && wishlistCount > 0 && <Count value={wishlistCount} />}
              </Link>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={t.cart.openCart}
                className="relative grid h-11 w-11 place-items-center text-ink-700 sm:h-10 sm:w-10 transition-colors hover:text-gold-600"
              >
                <ShoppingBag className="h-[1.1rem] w-[1.1rem]" aria-hidden />
                {hydrated && itemCount > 0 && <Count value={itemCount} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function Count({ value }: { value: number }) {
  return (
    <span className="absolute -end-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold-500 px-1 font-label text-[0.625rem] font-semibold tabular-nums text-ink-900">
      {value > 99 ? "99+" : value}
    </span>
  );
}
