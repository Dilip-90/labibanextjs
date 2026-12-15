"use client";

import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";

/*
 * The offer banner: the wording on one side, the garment on the other.
 *
 * The photograph used to be a 30%-opacity wash behind the text, where it read
 * as texture rather than as a product. It now sits in its own frame on the
 * trailing edge at full strength, with the dark field kept as a plain
 * background — so the picture is the picture and the text stays legible
 * without having to fight it. In right-to-left the grid mirrors, which puts
 * the frame on the other edge, as it should.
 */
export default function PromotionalBanner() {
  const { t, path } = useI18n();

  return (
    <section className="relative isolate overflow-hidden bg-ink-900 py-section">
      {/* A warm glow behind the frame, so the photograph is not floating on
          flat black. Decorative only. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-24 end-0 h-[32rem] w-[32rem] rounded-full bg-gold-500/15 blur-3xl"
      />

      <div className="container-lx relative">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="eyebrow text-gold-300">{t.home.promoEyebrow}</p>
            <h2 className="heading-lg mt-4 text-ivory">{t.home.promoTitle}</h2>
            <p className="body-lg mt-4 max-w-xl text-ivory/85">{t.home.promoText}</p>
            <ButtonLink
              href={`${path("/shop")}?availability=on-sale`}
              variant="gold"
              size="lg"
              className="mt-8"
            >
              {t.home.promoCta}
            </ButtonLink>
          </Reveal>

          <Reveal delay={0.1}>
            {/* The offset gold rule gives the frame depth without a drop
                shadow, which would disappear against the dark field. */}
            <div className="relative mx-auto w-full max-w-[26rem] lg:ms-auto lg:me-0">
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-4 -end-4 h-full w-full rounded-card border border-gold-500/45"
              />
              <div className="media-frame relative aspect-[4/5] w-full">
                <Image
                  src="/images/product_2.jpeg"
                  alt={t.home.promoImageAlt}
                  fill
                  sizes="(min-width: 1024px) 26rem, (min-width: 640px) 60vw, 90vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
