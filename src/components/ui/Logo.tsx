"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useI18n } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

/*
 * The brand mark is the supplied logo artwork, never a type-only wordmark.
 * `logo-mark.png` is that artwork with its outer field made transparent so it
 * sits cleanly on both ivory and dark surfaces; `logo.png` stays untouched for
 * the favicon and share image.
 *
 * `size` is the mark's width from the `lg` breakpoint up, `sizeSm` below it, so
 * the header can run a large centred mark on the desktop without crowding a
 * phone. Both are applied through custom properties rather than fixed width and
 * height attributes, which lets the size animate as the header shrinks.
 */
export function Logo({
  size = 56,
  sizeSm,
  className,
  linked = true,
  onDark = false,
  halo = false,
  priority = false,
}: {
  size?: number;
  sizeSm?: number;
  className?: string;
  linked?: boolean;
  onDark?: boolean;
  /** A soft gold wash behind the mark, to lift it off a light header. */
  halo?: boolean;
  priority?: boolean;
}) {
  const { path, t } = useI18n();

  const mark = (
    <span
      className={cn(
        "relative block shrink-0 h-[var(--logo-sm)] w-[var(--logo-sm)]",
        "lg:h-[var(--logo-lg)] lg:w-[var(--logo-lg)]",
        "transition-[width,height,transform] duration-400 ease-premium",
        "[@media(hover:hover)]:hover:scale-[1.04]",
        className,
      )}
      style={
        {
          "--logo-sm": `${sizeSm ?? size}px`,
          "--logo-lg": `${size}px`,
        } as CSSProperties
      }
    >
      {onDark && (
        <span
          aria-hidden
          className="absolute -inset-2 rounded-full bg-gold-400/12 blur-xl"
        />
      )}
      {halo && (
        <span
          aria-hidden
          className="absolute -inset-3 rounded-full bg-gold-300/20 blur-2xl"
        />
      )}
      <Image
        src="/images/logo-mark.png"
        alt="Labiba Fashion"
        width={240}
        height={240}
        priority={priority}
        className="relative h-full w-full object-contain"
      />
    </span>
  );

  if (!linked) return mark;

  return (
    <Link href={path("/")} aria-label={t.nav.home} className="inline-flex">
      {mark}
    </Link>
  );
}
