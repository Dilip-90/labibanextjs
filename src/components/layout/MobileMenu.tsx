"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { LanguageSwitcher } from "@/components/layout/Switchers";
import TodayOfferLink from "@/components/layout/TodayOfferLink";
import { useAuth } from "@/context/AuthProvider";
import { footerLegalLinks, mobileNav } from "@/data/navigation";
import { getCategories } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { EASE_PREMIUM, cn } from "@/lib/utils";
import { pick } from "@/i18n/config";

export default function MobileMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t, locale, path, dir } = useI18n();
  const { signedIn, signOut } = useAuth();
  const [expanded, setExpanded] = useState<string | null>(null);
  const categories = getCategories();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const offScreen = dir === "rtl" ? "100%" : "-100%";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-ink-900/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.menu}
            className="absolute inset-y-0 start-0 flex w-[min(86vw,22rem)] flex-col bg-ivory shadow-lift"
            initial={{ x: offScreen }}
            animate={{ x: 0 }}
            exit={{ x: offScreen }}
            transition={{ duration: 0.38, ease: EASE_PREMIUM }}
          >
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <Logo size={40} />
              <button
                type="button"
                onClick={onClose}
                aria-label={t.nav.closeMenu}
                className="grid h-11 w-11 place-items-center rounded-xs text-ink-800 transition-colors hover:bg-gold-50 hover:text-gold-700"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <nav aria-label={t.nav.menu} className="flex-1 overflow-y-auto px-2 py-4">
              {mobileNav.map((item) => {
                const category = item.categorySlug
                  ? categories.find((c) => c.slug === item.categorySlug)
                  : undefined;

                if (!category) {
                  return (
                    <Link
                      key={item.path}
                      href={path(item.path)}
                      onClick={onClose}
                      className="block px-4 py-3.5 font-label text-[0.9rem] font-semibold uppercase tracking-wider2 text-ink-900 transition-colors hover:text-gold-600"
                    >
                      {t.nav[item.labelKey]}
                    </Link>
                  );
                }

                const isOpen = expanded === category.slug;
                return (
                  <div key={item.path} className="border-b border-ink-100/70 last:border-0">
                    <div className="flex items-center">
                      <Link
                        href={path(item.path)}
                        onClick={onClose}
                        className="flex-1 px-4 py-3.5 font-label text-[0.9rem] font-semibold uppercase tracking-wider2 text-ink-900"
                      >
                        {t.nav[item.labelKey]}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : category.slug)}
                        aria-expanded={isOpen}
                        aria-label={pick(category.name, locale)}
                        className="grid h-11 w-11 place-items-center rounded-xs text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                      >
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition-transform duration-250",
                            isOpen && "rotate-180",
                          )}
                          aria-hidden
                        />
                      </button>
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE_PREMIUM }}
                          className="overflow-hidden"
                        >
                          <div className="pb-2 ps-6">
                            {category.subcategories.map((sub) => (
                              <Link
                                key={sub.slug}
                                href={path(`/category/${category.slug}/${sub.slug}`)}
                                onClick={onClose}
                                className="block rounded-xs px-4 py-3 text-[1rem] text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                              >
                                {pick(sub.name, locale)}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* Today's offer, last in the list as it is last in the row */}
              <TodayOfferLink
                className="mt-1 block rounded-xs px-4 py-3 text-[1rem] font-semibold text-gold-700 transition-colors hover:bg-gold-50 hover:text-ink-900"
                onNavigate={onClose}
              />

              {/* Account */}
              <div className="mt-4 border-t border-ink-100 pt-4">
                {signedIn ? (
                  <>
                    <Link
                      href={path("/account")}
                      onClick={onClose}
                      className="block px-4 py-3 font-label text-[0.9rem] font-semibold uppercase tracking-wider2 text-ink-900"
                    >
                      {t.nav.account}
                    </Link>
                    <Link
                      href={path("/account/orders")}
                      onClick={onClose}
                      className="block rounded-xs px-4 py-3 text-[1rem] text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                    >
                      {t.nav.myOrders}
                    </Link>
                    <Link
                      href={path("/account/profile")}
                      onClick={onClose}
                      className="block rounded-xs px-4 py-3 text-[1rem] text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                    >
                      {t.nav.profileAddresses}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        onClose();
                      }}
                      className="block w-full rounded-xs px-4 py-3 text-start text-[1rem] text-ink-600 transition-colors hover:text-berry-600"
                    >
                      {t.nav.signOut}
                    </button>
                  </>
                ) : (
                  <Link
                    href={path("/login")}
                    onClick={onClose}
                    className="block px-4 py-3 font-label text-[0.9rem] font-semibold uppercase tracking-wider2 text-ink-900"
                  >
                    {t.nav.login}
                  </Link>
                )}
              </div>

              {/* Help and policies */}
              <div className="mt-4 border-t border-ink-100 pt-4">
                <Link
                  href={path("/faq")}
                  onClick={onClose}
                  className="block rounded-xs px-4 py-3 text-[1rem] text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                >
                  {t.nav.faq}
                </Link>
                {footerLegalLinks.map((item) => (
                  <Link
                    key={item.path}
                    href={path(item.path)}
                    onClick={onClose}
                    className="block rounded-xs px-4 py-3 text-[1rem] text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                  >
                    {t.nav[item.labelKey]}
                  </Link>
                ))}
              </div>
            </nav>

            <div className="flex items-center justify-between gap-4 border-t border-ink-100 px-5 py-4">
              <LanguageSwitcher />
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
