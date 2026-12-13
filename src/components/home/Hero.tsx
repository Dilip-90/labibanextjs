"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { useI18n } from "@/i18n/LocaleProvider";
import { EASE_PREMIUM, cn } from "@/lib/utils";

const SLIDES = [
  { image: "/images/product_1.jpeg", to: "/category/women" },
  { image: "/images/product_3.jpeg", to: "/shop?sort=newest" },
  { image: "/images/placeholder-product.png", to: "/category/men" },
];

export default function Hero() {
  const { t, path } = useI18n();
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

  return (
    <section className="relative isolate min-h-[clamp(30rem,78dvh,42rem)] overflow-hidden bg-ink-900">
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
            src={art.image}
            alt=""
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/70 to-ink-900/35" />
      {/* A second veil from the reading edge keeps the copy legible whichever
          photograph is on screen. */}
      <div className="veil-reading absolute inset-0" />

      <div className="container-lx relative flex min-h-[clamp(30rem,78dvh,42rem)] items-end pb-14 pt-24 sm:items-center sm:pb-20">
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
    </section>
  );
}
