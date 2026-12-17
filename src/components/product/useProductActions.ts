"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import {
  availableColors,
  availableSizes,
  discountPercent,
  isInStock,
} from "@/lib/services/products";
import { REQUIRE_SIGN_IN } from "@/lib/access";
import { returnToQuery } from "@/lib/returnTo";
import type { Product } from "@/types";

/*
 * Everything a product tile does, with none of how it looks.
 *
 * The grid card and the list row offer the same four actions over the same
 * piece — wishlist, comparison, quick view, copy link — and add to the bag on
 * the same terms. Only their arrangement differs, so the behaviour is written
 * once here and each layout reads it, rather than the list row restating the
 * card's logic and the two drifting apart.
 */
export function useProductActions(product: Product) {
  const { path } = useI18n();
  const {
    isWished,
    toggleWishlist,
    addToCart,
    hydrated,
    isCompared,
    toggleCompare,
    compareFull,
    maxCompare,
  } = useStore();
  const { ready, signedIn } = useAuth();
  const router = useRouter();

  const [activeColor, setActiveColor] = useState(0);
  const [quickView, setQuickView] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* The tile can leave the page while the "copied" tick is still showing — a
     filter that drops it, a page of results turned — and a timer firing into
     an unmounted tile would set state on nothing. */
  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    [],
  );

  const inStock = isInStock(product);
  const discount = discountPercent(product);
  const wished = hydrated && isWished(product.id);
  const compared = hydrated && isCompared(product.id);

  /* Whoever may fill the comparison may also find it full. While the gate is
     held open that is everybody; with it on, a guest is sent to sign in
     before any of this matters. See src/lib/access.ts. */
  const mayCompare = !REQUIRE_SIGN_IN || signedIn;
  const compareFilled = hydrated && mayCompare && !compared && compareFull;

  /* Which photograph the chosen colourway is shown in, and the one the card
     cross-fades to under a pointer. */
  const colorIndex = product.colors[activeColor]?.imageIndex ?? 0;
  const image = product.images[colorIndex] ?? product.images[0];
  const hoverImage =
    product.images.length > 1
      ? product.images[(colorIndex + 1) % product.images.length]
      : null;

  const href = path(`/product/${product.slug}`);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${href}`);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard access can be refused; the product link stays reachable
         through the tile itself, so there is nothing to recover from. */
    }
  };

  /*
   * Every style is sold in several sizes and colours, so adding straight from
   * the tile would be guessing at the order. Where exactly one of each is in
   * stock there is nothing to guess and the piece goes into the bag;
   * otherwise the quick view opens on the choice. The button never does
   * nothing.
   */
  const onlySize = availableSizes(product);
  const onlyColor = availableColors(product);
  const oneChoice = onlySize.length === 1 && onlyColor.length === 1;

  /*
   * Comparing belongs to an account when the gate is on: a guest is taken to
   * sign in first and brought back to the page they were reading — with the
   * piece still in front of them, one click from the comparison — rather than
   * to an empty comparison page. Held open, the piece simply goes into the
   * comparison, the same as the wishlist beside it.
   */
  const onCompare = () => {
    if (REQUIRE_SIGN_IN) {
      /* Nothing until the session has been read, or the shop cannot tell a
         customer from a guest and would send the wrong one away. */
      if (!ready) return;
      if (!signedIn) {
        router.push(path(`/login${returnToQuery(window.location.pathname)}`));
        return;
      }
    }
    toggleCompare(product.id);
  };

  const addOrChoose = () => {
    if (!inStock) return;
    if (oneChoice) {
      addToCart(product, onlySize[0], onlyColor[0].slug);
      return;
    }
    setQuickView(true);
  };

  return {
    href,
    image,
    hoverImage,
    inStock,
    discount,
    wished,
    compared,
    compareFilled,
    maxCompare,
    copied,
    activeColor,
    setActiveColor,
    quickView,
    setQuickView,
    toggleWishlist: () => toggleWishlist(product.id),
    onCompare,
    copyLink,
    addOrChoose,
  };
}
