"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PriceDisplay } from "@/components/ui/Primitives";
import { useAuth } from "@/context/AuthProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { getOnSaleProducts } from "@/lib/services/products";
import {
  canShowOfferPopup,
  offerPopupKey,
  rememberOfferPopup,
} from "@/lib/services/offerPopup";
import { pick } from "@/i18n/config";

/*
 * The offer popup: one reduced style, priced, with a way straight to it.
 *
 * It waits five minutes before appearing, so it never interrupts someone who
 * has only just arrived, and it shows once:
 *
 *   - dismissed                 -> not again for the rest of this visit
 *   - "don't show this again"   -> not again on this browser, for that person
 *   - newsletter signed up for  -> not again, for that person
 *
 * See lib/services/offerPopup.ts for those records. The timer is cleared when
 * the component goes away, so moving between pages neither stacks up timers
 * nor restarts the wait.
 *
 * The style shown is read from the catalogue rather than written here, so it
 * is always something the shop is actually reducing and nothing has to be kept
 * in step by hand.
 */

/** How long after the page opens the offer appears. */
const DELAY_MS = 5 * 60 * 1000;

export default function OfferPopup() {
  const { t, locale, path } = useI18n();
  const { account } = useAuth();

  const [open, setOpen] = useState(false);
  const [never, setNever] = useState(false);

  /*
   * Which record this person's answer belongs to. The session is fetched from
   * the server just after the page loads, so for the first moments there is
   * nobody signed in yet and the key changes once that comes back.
   */
  const key = offerPopupKey(account?.email ?? null);

  /*
   * When the page was opened. The five minutes are counted from there, so the
   * session arriving — or the customer signing in — does not put the wait back
   * to the beginning.
   */
  const openedAt = useRef<number | null>(null);

  useEffect(() => {
    /* Set on the first run only, so later runs measure from the same moment. */
    openedAt.current ??= Date.now();

    const remaining = Math.max(0, DELAY_MS - (Date.now() - openedAt.current));

    /* The state change happens when the timer fires, not during the effect. */
    const timer = window.setTimeout(() => {
      if (!canShowOfferPopup(key)) return;

      setOpen(true);
    }, remaining);

    return () => window.clearTimeout(timer);
  }, [key]);

  const close = () => {
    rememberOfferPopup(key, never);
    setOpen(false);
  };

  /* The deepest reduction in the catalogue is the one worth interrupting for. */
  const offer = getOnSaleProducts(1)[0];

  /* Nothing is reduced: there is no offer to highlight, so there is no popup. */
  if (!offer) return null;

  const image = offer.images[0] ?? "/images/placeholder-product.png";
  const percent =
    typeof offer.salePrice === "number" && offer.salePrice < offer.price
      ? Math.round(((offer.price - offer.salePrice) / offer.price) * 100)
      : 0;

  return (
    <Modal open={open} onClose={close} title={t.home.popupTitle} size="lg">
      <div className="grid items-center gap-7 sm:grid-cols-2 sm:gap-9">
        <div className="relative aspect-square overflow-hidden rounded-xs bg-gold-50 max-sm:aspect-[16/10]">
          <Image
            src={image}
            alt={pick(offer.name, locale)}
            fill
            sizes="(min-width: 640px) 22rem, 100vw"
            className="object-cover"
          />
          {percent > 0 && (
            <span className="absolute start-3 top-3 rounded-full bg-berry-500 px-3 py-1 font-label text-[0.78rem] font-bold text-white">
              −{percent}%
            </span>
          )}
        </div>

        {/* The heading is the modal's own, in the bar above, so it is not
            repeated here. */}
        <div className="min-w-0">
          <p className="body-base">{t.home.popupText}</p>

          <p className="mt-5 font-display text-[1.35rem] font-medium leading-snug text-ink-900">
            {pick(offer.name, locale)}
          </p>
          <p className="body-sm mt-1.5 line-clamp-2">
            {pick(offer.shortDescription, locale)}
          </p>

          <PriceDisplay
            price={offer.price}
            salePrice={offer.salePrice}
            size="lg"
            className="mt-4"
          />

          <div className="mt-6 flex flex-col gap-3">
            <ButtonLink
              href={path(`/product/${offer.slug}`)}
              variant="gold"
              size="md"
              fullWidth
              onClick={close}
            >
              {t.home.popupCta}
            </ButtonLink>
            <ButtonLink
              href={`${path("/shop")}?availability=on-sale`}
              variant="outline"
              size="md"
              fullWidth
              arrow
              onClick={close}
            >
              {t.home.popupAllOffers}
            </ButtonLink>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-[0.9rem] text-ink-700">
            <input
              type="checkbox"
              checked={never}
              onChange={(event) => setNever(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-gold-600"
            />
            {t.home.popupDismiss}
          </label>
        </div>
      </div>
    </Modal>
  );
}
