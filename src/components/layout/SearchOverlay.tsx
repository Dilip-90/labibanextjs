"use client";

import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchProducts, effectivePrice } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { EASE_PREMIUM } from "@/lib/utils";

export default function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  // The panel holds the query, so closing the overlay clears it on unmount.
  return <AnimatePresence>{open && <SearchPanel onClose={onClose} />}</AnimatePresence>;
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const { t, locale, path, money } = useI18n();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const focus = window.setTimeout(() => input.current?.focus(), 80);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(focus);
    };
  }, [onClose]);

  const trimmed = query.trim();

  const results = useMemo(() => {
    if (trimmed.length < 2) return [];
    return searchProducts(trimmed).slice(0, 6);
  }, [trimmed]);

  const showHint = trimmed.length > 0 && trimmed.length < 2;
  const showEmpty = trimmed.length >= 2 && results.length === 0;

  return (
    <div className="fixed inset-0 z-[85]">
      <motion.div
        className="absolute inset-0 bg-ink-900/55 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.search}
        className="absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto bg-ivory shadow-lift"
        initial={{ y: "-100%" }}
        animate={{ y: 0 }}
        exit={{ y: "-100%" }}
        transition={{ duration: 0.4, ease: EASE_PREMIUM }}
      >
        <div className="container-lx py-6 sm:py-8">
          <div className="flex items-center gap-3 border-b border-ink-200 pb-3">
            <Search className="h-5 w-5 shrink-0 text-gold-600" aria-hidden />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.nav.searchPlaceholder}
              aria-label={t.nav.search}
              className="w-full bg-transparent py-2 font-display text-[1.35rem] text-ink-900 placeholder:text-ink-400 focus:outline-none sm:text-[1.75rem]"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label={t.nav.close}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xs text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          {showHint && <p className="body-sm mt-5">{t.nav.searchHint}</p>}
          {showEmpty && <p className="body-sm mt-5">{t.nav.noSearchResults}</p>}

          {results.length > 0 && (
            <div className="mt-6">
              <p className="eyebrow mb-4">{t.nav.searchResults}</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {results.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={path(`/product/${product.slug}`)}
                      onClick={onClose}
                      className="flex items-center gap-4 p-2 transition-colors hover:bg-gold-50"
                    >
                      <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-card bg-ink-50">
                        <Image
                          src={product.images[0]}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-[1rem] text-ink-900">
                          {product.name[locale]}
                        </span>
                        <span className="mt-1 block font-label text-[0.8125rem] text-ink-500">
                          {money(effectivePrice(product))}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <Link
                href={`${path("/shop")}?q=${encodeURIComponent(trimmed)}`}
                onClick={onClose}
                className="link-underline mt-5 inline-block font-label text-[0.81rem] uppercase tracking-wider2 text-gold-700"
              >
                {t.nav.viewAll}
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
