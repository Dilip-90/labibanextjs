"use client";

import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/ui/Primitives";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/services/orders";
import { EASE_PREMIUM } from "@/lib/utils";
import { pick } from "@/i18n/config";

export default function CartDrawer() {
  const { t, f, locale, path, money } = useI18n();
  const {
    items,
    itemCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    removeItem,
    setQuantity,
  } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [cartOpen, setCartOpen]);

  const remaining = FREE_SHIPPING_THRESHOLD - cartSubtotal;

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[88]">
          <motion.div
            className="absolute inset-0 bg-ink-900/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.cart.title}
            className="absolute inset-y-0 end-0 flex w-[min(92vw,26rem)] flex-col bg-ivory shadow-lift"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: EASE_PREMIUM }}
          >
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
                {t.cart.title}
                {itemCount > 0 && (
                  <span className="ms-2 text-gold-600">({itemCount})</span>
                )}
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={t.nav.close}
                className="grid h-11 w-11 place-items-center rounded-xs text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700 sm:h-10 sm:w-10"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-50 text-gold-500">
                  <ShoppingBag className="h-6 w-6" aria-hidden />
                </span>
                <div>
                  <p className="heading-sm">{t.cart.empty}</p>
                  <p className="body-sm mt-2">{t.cart.emptyText}</p>
                </div>
                <Button variant="primary" onClick={() => setCartOpen(false)}>
                  {t.cart.continueShopping}
                </Button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {remaining > 0 && (
                    <p className="mb-4 bg-gold-50 px-3 py-2.5 text-center font-label text-[0.8rem] text-gold-700">
                      {f(t.cart.freeShippingNote, {
                        amount: money(FREE_SHIPPING_THRESHOLD),
                      })}
                    </p>
                  )}

                  <ul className="divide-y divide-ink-100">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-4 py-4">
                        <Link
                          href={path(`/product/${item.slug}`)}
                          onClick={() => setCartOpen(false)}
                          className="relative h-24 w-20 shrink-0 overflow-hidden rounded-card bg-ink-50"
                        >
                          <Image
                            src={item.image}
                            alt={pick(item.name, locale)}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <Link
                            href={path(`/product/${item.slug}`)}
                            onClick={() => setCartOpen(false)}
                            className="font-display text-[1.02rem] leading-snug text-ink-900 transition-colors hover:text-gold-700"
                          >
                            {pick(item.name, locale)}
                          </Link>
                          <p className="mt-1 font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-600">
                            {item.size} · {pick(item.colorName, locale)}
                          </p>

                          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                            <QuantitySelector
                              value={item.quantity}
                              max={Math.min(item.maxStock, 20)}
                              onChange={(next) => setQuantity(item.key, next)}
                              size="sm"
                            />
                            <div className="text-end">
                              <p className="font-label text-[0.9rem] text-ink-900">
                                {money(item.price * item.quantity)}
                              </p>
                              <button
                                type="button"
                                onClick={() => removeItem(item.key)}
                                className="mt-1 inline-flex items-center gap-1 text-[0.8rem] text-ink-500 transition-colors hover:text-berry-500"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden />
                                {t.cart.remove}
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-ink-100 px-5 py-5">
                  <div className="flex items-baseline justify-between">
                    <span className="font-label text-[0.8125rem] uppercase tracking-wider2 text-ink-600">
                      {t.cart.subtotal}
                    </span>
                    <span className="font-label text-[1.05rem] text-ink-900">
                      {money(cartSubtotal)}
                    </span>
                  </div>
                  <p className="body-sm mt-1 text-[0.81rem]">
                    {t.cart.calculatedAtCheckout}
                  </p>

                  <div className="mt-4 flex flex-col gap-2">
                    <ButtonLink
                      href={path("/checkout")}
                      variant="gold"
                      fullWidth
                      onClick={() => setCartOpen(false)}
                    >
                      {t.cart.checkout}
                    </ButtonLink>
                    <ButtonLink
                      href={path("/cart")}
                      variant="outline"
                      fullWidth
                      onClick={() => setCartOpen(false)}
                    >
                      {t.cart.title}
                    </ButtonLink>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
