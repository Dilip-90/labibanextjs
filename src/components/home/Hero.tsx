"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Menu, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { useI18n } from "@/i18n/LocaleProvider";
import { getCategories } from "@/lib/services/products";
import { EASE_PREMIUM, cn } from "@/lib/utils";
import { pick } from "@/i18n/config";

/*
 * The artwork is built from the project's own photography by
 * scripts/banners (see the README): a soft field taken from the same
 * photograph, with the garment set to one side. Two of each, because the side
 * the garment stands on has to be the one the headline does not.
 */
const SLIDES = [
  { art: "banner-1", to: "/category/women" },
  { art: "banner-2", to: "/shop?sort=newest" },
  { art: "banner-3", to: "/category/men" },
];

export default function Hero() {
  const { t, dir, path } = useI18n();
  const [index, setIndex] = useState(0);
  const slides = t.home.heroSlides;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % slides.length),
      7000,
    );
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const slide = slides[index];
  const art = SLIDES[index];
  const image = `/images/banners/${art.art}-${dir === "rtl" ? "rtl" : "ltr"}.jpg`;

  return (
    <section className="relative w-full lg:grid lg:grid-cols-[clamp(17rem,21vw,21rem)_1fr]">
      <CategorySidebar />

      <div className="relative isolate min-h-[clamp(26rem,62vh,34rem)] overflow-hidden bg-ink-900">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: EASE_PREMIUM }}
          >
            <Image
              src={image}
              alt=""
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 80vw, 100vw"
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Light enough to leave the garment visible. The headline's real
            contrast over the finished plate is measured, not guessed; see the
            banner-contrast check in the README. */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/25 to-transparent" />
        {/* A second veil from the reading edge keeps the copy legible whichever
            photograph is on screen. */}
        <div className="veil-reading absolute inset-0" />

        <div className="relative flex min-h-[clamp(26rem,62vh,34rem)] items-end px-5 pb-14 pt-20 sm:items-center sm:px-10 sm:pb-16 lg:px-14">
          <div className="max-w-xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.6, ease: EASE_PREMIUM }}
              >
                <p className="eyebrow text-gold-300">{slide.eyebrow}</p>
                <h1 className="heading-xl mt-4 text-ivory">{slide.title}</h1>
                <p className="body-lg mt-5 max-w-lg text-ivory">{slide.text}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href={path(art.to)} variant="gold" size="lg">
                    {slide.cta}
                  </ButtonLink>
                  <ButtonLink
                    href={path("/shop")}
                    variant="outline-light"
                    size="lg"
                  >
                    {t.nav.allProducts}
                  </ButtonLink>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Slide controls */}
        <div className="absolute bottom-1 end-4 flex items-center gap-1 sm:end-7">
          {slides.map((item, position) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setIndex(position)}
              aria-label={item.eyebrow}
              aria-current={position === index}
              className="group grid h-11 place-items-center px-1.5"
            >
              <span
                aria-hidden
                className={cn(
                  "block h-[4px] rounded-full transition-all duration-400 ease-premium",
                  position === index
                    ? "w-10 bg-gold-400"
                    : "w-5 bg-ivory/55 group-hover:bg-ivory/80",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- sidebar */

type Entry = {
  key: string;
  label: string;
  to: string;
  /* Only a range with something under it gets a plus and a panel. */
  children?: { slug: string; label: string; to: string }[];
};

/*
 * The column beside the banner. A row carries a plus and opens a panel only
 * when it actually has subcategories; the rest are plain links, which is why
 * the list is built rather than written out.
 *
 * The panel opens on hover, on keyboard focus, and on a tap of the plus — a
 * touch screen has no hover, and without the button the ranges would be
 * unreachable here.
 */
function CategorySidebar() {
  const { t, locale, path } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  const categories = getCategories();

  const entries: Entry[] = [
    ...categories.map((category) => ({
      key: category.slug,
      label: pick(category.name, locale),
      to: `/category/${category.slug}`,
      children: category.subcategories.map((sub) => ({
        slug: sub.slug,
        label: pick(sub.name, locale),
        to: `/category/${category.slug}/${sub.slug}`,
      })),
    })),
    { key: "new", label: t.nav.newIn, to: "/shop?sort=newest" },
    { key: "sale", label: t.nav.onSale, to: "/shop?availability=on-sale" },
    {
      key: "best",
      label: t.home.bestSellersTitle,
      to: "/shop?sort=best-selling",
    },
    { key: "all", label: t.nav.allProducts, to: "/shop" },
  ];

  return (
    <nav
      aria-label={t.nav.browseRanges}
      className="relative z-20 hidden border-e border-ink-100 bg-ivory lg:block"
    >
      <p className="flex items-center justify-between gap-3 border-b border-ink-100 px-6 py-4 font-label text-[0.8rem] font-semibold uppercase tracking-label text-ink-900">
        {t.nav.browseRanges}
        <Menu className="h-5 w-5 text-ink-600" aria-hidden />
      </p>

      <ul>
        {entries.map((entry) => (
          <li
            key={entry.key}
            className="relative border-b border-ink-100/80 last:border-0"
            onMouseEnter={() => entry.children && setOpen(entry.key)}
            onMouseLeave={() => setOpen(null)}
          >
            <div className="flex items-center">
              <Link
                href={path(entry.to)}
                className="flex-1 px-6 py-[0.92rem] text-[0.975rem] text-ink-800 transition-colors hover:text-gold-700"
              >
                {entry.label}
              </Link>

              {entry.children && (
                <button
                  type="button"
                  onClick={() =>
                    setOpen((value) => (value === entry.key ? null : entry.key))
                  }
                  onFocus={() => setOpen(entry.key)}
                  aria-expanded={open === entry.key}
                  aria-label={entry.label}
                  className="grid h-11 w-11 shrink-0 place-items-center text-ink-600 transition-colors hover:text-gold-700"
                >
                  <Plus
                    className={cn(
                      "h-4 w-4 transition-transform duration-250",
                      open === entry.key && "rotate-45",
                    )}
                    aria-hidden
                  />
                </button>
              )}
            </div>

            {/* Mega menu */}
            <AnimatePresence>
              {entry.children && open === entry.key && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2, ease: EASE_PREMIUM }}
                  className="absolute start-full top-0 z-30 ms-px w-[min(26rem,40vw)] rounded-e-card border border-ink-100 bg-white p-6 shadow-lift"
                >
                  <p className="eyebrow mb-4">{entry.label}</p>
                  <ul className="grid gap-1 sm:grid-cols-2">
                    {entry.children.map((child) => (
                      <li key={child.slug}>
                        <Link
                          href={path(child.to)}
                          onClick={() => setOpen(null)}
                          className="flex items-center gap-2 rounded-xs px-3 py-2.5 text-[0.95rem] text-ink-700 transition-colors hover:bg-gold-50 hover:text-gold-700"
                        >
                          <ChevronRight
                            className="flip-rtl h-3.5 w-3.5 shrink-0 text-gold-600"
                            aria-hidden
                          />
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ul>
    </nav>
  );
}
