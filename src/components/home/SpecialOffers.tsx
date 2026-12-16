"use client";

import { useSyncExternalStore } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SPECIAL_OFFERS_ID } from "@/components/layout/TodayOfferLink";
import { StaggerGroup, StaggerItem } from "@/components/ui/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";
import {
  countdownSnapshot,
  countdownServerSnapshot,
  subscribeCountdown,
} from "@/lib/countdown";
import type { Product } from "@/types";

/*
 * Reduced styles with the time left on the promotion. The clock is read
 * through a store whose server snapshot is `null`, so the first paint shows
 * dashes rather than a figure the server and the browser would disagree
 * about; see src/lib/countdown.ts.
 */
export default function SpecialOffers({ products }: { products: Product[] }) {
  const { t, path } = useI18n();
  if (products.length === 0) return null;

  return (
    <section
      id={SPECIAL_OFFERS_ID}
      /* Clears the sticky header so the heading is not hidden on arrival. */
      className="scroll-mt-[150px] bg-gold-50/60 py-section lg:scroll-mt-[190px]"
    >
      <div className="container-lx">
        <SectionHeading
          eyebrow={t.nav.onSale}
          title={t.home.offersTitle}
          text={t.home.offersText}
          align="start"
          action={
            <div className="flex flex-col items-start gap-4 sm:items-end">
              <Countdown />
              <Link
                href={path("/shop?availability=on-sale")}
                className="inline-flex items-center gap-2 font-label text-[0.8125rem] font-semibold uppercase tracking-wider2 text-gold-700 transition-colors hover:text-ink-900"
              >
                {t.nav.viewAll}
                <ArrowRight className="flip-rtl h-4 w-4" aria-hidden />
              </Link>
            </div>
          }
        />

        <StaggerGroup className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
          {products.map((product, index) => (
            <StaggerItem key={product.id} index={index}>
              <ProductCard
                product={product}
                sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 50vw"
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}

function Countdown() {
  const { t } = useI18n();
  const remaining = useSyncExternalStore(
    subscribeCountdown,
    countdownSnapshot,
    countdownServerSnapshot,
  );

  const parts: { value: number | null; unit: string }[] = [
    { value: remaining?.days ?? null, unit: t.home.offersDays },
    { value: remaining?.hours ?? null, unit: t.home.offersHours },
    { value: remaining?.minutes ?? null, unit: t.home.offersMinutes },
    { value: remaining?.seconds ?? null, unit: t.home.offersSeconds },
  ];

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <p className="font-label text-[0.78rem] font-semibold uppercase tracking-wider2 text-ink-600">
        {t.home.offersEndsIn}
      </p>
      <div
        className="flex items-center gap-2"
        role="timer"
        aria-label={t.home.offersEndsIn}
      >
        {parts.map((part) => (
          <span
            key={part.unit}
            className="grid h-[3.6rem] w-[3.6rem] place-items-center rounded-card bg-ink-900"
          >
            {/* The label face, not the display serif: its 1 is unambiguous. */}
            <span className="font-label text-[1.25rem] font-semibold leading-none tabular-nums text-ivory">
              {part.value === null ? "--" : String(part.value).padStart(2, "0")}
            </span>
            <span className="mt-0.5 font-label text-[0.68rem] font-semibold uppercase tracking-label text-gold-300">
              {part.unit}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
