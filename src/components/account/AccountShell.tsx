"use client";

import { Heart, KeyRound, LayoutGrid, LogOut, MapPin, Package, UserRound } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, LoadingState } from "@/components/ui/Primitives";
import { useAuth } from "@/context/AuthProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

/*
 * Frame shared by every signed-in page: the side navigation plus the guard
 * that asks the visitor to sign in. The guard waits for `ready` so the
 * server-rendered markup and the first client render agree.
 */

export function AccountShell({
  active,
  children,
}: {
  active: "overview" | "orders" | "profile" | "password";
  children: React.ReactNode;
}) {
  const { t, path } = useI18n();
  const { ready, signedIn, signOut } = useAuth();

  if (!ready) {
    return (
      <div className="container-lx py-section-sm">
        <LoadingState />
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="container-lx">
        <EmptyState
          icon={<UserRound className="h-6 w-6" aria-hidden />}
          title={t.account.signInRequired}
          text={t.account.signInRequiredText}
          action={
            <ButtonLink href={path("/login")} variant="primary">
              {t.account.signInCta}
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const links = [
    { key: "overview", to: "/account", label: t.account.menuOverview, icon: LayoutGrid },
    { key: "orders", to: "/account/orders", label: t.account.menuOrders, icon: Package },
    { key: "profile", to: "/account/profile", label: t.account.menuProfile, icon: MapPin },
    { key: "password", to: "/account/password", label: t.account.menuPassword, icon: KeyRound },
  ] as const;

  return (
    <div className="container-lx py-section-sm">
      <div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-14">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <nav aria-label={t.account.title}>
            {/* Scrolls sideways on phones rather than stacking four tall rows. */}
            <ul className="no-scrollbar flex gap-2 overflow-x-auto border-b border-ink-100 pb-3 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-b-0 lg:pb-0">
              {links.map((link) => {
                const Icon = link.icon;
                const current = link.key === active;
                return (
                  <li key={link.key} className="shrink-0 lg:shrink">
                    <Link
                      href={path(link.to)}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 whitespace-nowrap px-4 py-3 font-label text-[0.72rem] uppercase tracking-wider2 transition-colors lg:w-full",
                        current
                          ? "bg-ink-900 text-ivory"
                          : "text-ink-600 hover:bg-gold-50 hover:text-gold-700",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden />
                      {link.label}
                    </Link>
                  </li>
                );
              })}

              <li className="shrink-0 lg:shrink">
                <Link
                  href={path("/wishlist")}
                  className="flex items-center gap-3 whitespace-nowrap px-4 py-3 font-label text-[0.72rem] uppercase tracking-wider2 text-ink-600 transition-colors hover:bg-gold-50 hover:text-gold-700 lg:w-full"
                >
                  <Heart className="h-4 w-4 shrink-0" aria-hidden />
                  {t.account.menuWishlist}
                </Link>
              </li>

              <li className="shrink-0 lg:mt-4 lg:shrink lg:border-t lg:border-ink-100 lg:pt-4">
                <button
                  type="button"
                  onClick={signOut}
                  className="flex w-full items-center gap-3 whitespace-nowrap px-4 py-3 font-label text-[0.72rem] uppercase tracking-wider2 text-ink-500 transition-colors hover:text-berry-500"
                >
                  <LogOut className="flip-rtl h-4 w-4 shrink-0" aria-hidden />
                  {t.nav.signOut}
                </button>
              </li>
            </ul>
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
