"use client";

import Image from "next/image";
import Link from "next/link";
import { useI18n } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

/*
 * The brand mark is the supplied logo artwork, never a type-only wordmark.
 * `logo-mark.png` is that artwork with its outer field made transparent so it
 * sits cleanly on both ivory and dark surfaces; `logo.png` stays untouched for
 * the favicon and share image.
 */
export function Logo({
  size = 56,
  className,
  linked = true,
  onDark = false,
  priority = false,
}: {
  size?: number;
  className?: string;
  linked?: boolean;
  onDark?: boolean;
  priority?: boolean;
}) {
  const { path, t } = useI18n();

  const mark = (
    <span
      className={cn(
        "relative block shrink-0 transition-transform duration-400 ease-premium hover:scale-[1.04]",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {onDark && (
        <span
          aria-hidden
          className="absolute -inset-2 rounded-full bg-gold-400/12 blur-xl"
        />
      )}
      <Image
        src="/images/logo-mark.png"
        alt="Labiba Fashion"
        width={size * 2}
        height={size * 2}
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
