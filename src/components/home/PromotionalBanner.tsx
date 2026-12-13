"use client";

import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";

export default function PromotionalBanner() {
  const { t, path } = useI18n();

  return (
    <section className="relative isolate overflow-hidden bg-ink-900 py-section">
      <Image
        src="/images/product_2.jpeg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-900 via-ink-900/80 to-ink-900/35" />

      <div className="container-lx relative">
        <Reveal className="max-w-xl">
          <p className="eyebrow text-gold-300">{t.home.promoEyebrow}</p>
          <h2 className="heading-lg mt-4 text-ivory">{t.home.promoTitle}</h2>
          <p className="body-lg mt-4 text-ivory/85">{t.home.promoText}</p>
          <ButtonLink
            href={`${path("/shop")}?availability=on-sale`}
            variant="gold"
            size="lg"
            className="mt-8"
          >
            {t.home.promoCta}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
