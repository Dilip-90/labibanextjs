"use client";

import { ChevronLeft, ChevronRight, Minus, Plus, Star } from "lucide-react";
import type { ReactNode } from "react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { useI18n } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

/* ---------- Breadcrumb ---------- */

export interface Crumb {
  label: string;
  /** Locale-free path; omit for the current page. */
  to?: string;
}

export function Breadcrumb({
  items,
  light = false,
}: {
  items: Crumb[];
  light?: boolean;
}) {
  return (
    <nav aria-label="Breadcrumb">
      <ol
        className={cn(
          "flex flex-wrap items-center gap-x-2 gap-y-1 font-label text-[0.85rem] font-medium",
          light ? "text-ivory/85" : "text-ink-600",
        )}
      >
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              {item.to && !last ? (
                <LocaleLink
                  to={item.to}
                  className={cn(
                    "transition-colors",
                    light ? "hover:text-gold-300" : "hover:text-gold-600",
                  )}
                >
                  {item.label}
                </LocaleLink>
              ) : (
                <span className={cn("font-semibold", light ? "text-ivory" : "text-ink-900")}>
                  {item.label}
                </span>
              )}
              {!last && (
                <ChevronRight
                  className="flip-rtl h-3.5 w-3.5 shrink-0 opacity-60"
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- Price ---------- */

export function PriceDisplay({
  price,
  salePrice,
  size = "md",
  showBadge = false,
  strikeFirst = false,
  className,
}: {
  price: number;
  salePrice?: number;
  size?: "sm" | "md" | "lg";
  showBadge?: boolean;
  /**
   * Put the old price before the new one. The list row reads the reduction
   * as a story — was this, is now that — where a tile, which has one line
   * for it, leads with what the shopper will actually pay.
   */
  strikeFirst?: boolean;
  className?: string;
}) {
  const { money, t, f } = useI18n();
  const reduced = typeof salePrice === "number" && salePrice < price;
  const percent = reduced ? Math.round(((price - salePrice) / price) * 100) : 0;

  const scale = {
    sm: "text-[0.95rem]",
    md: "text-[1.075rem]",
    lg: "text-[1.4rem]",
  }[size];

  const now = (
    <span key="now" className={cn("font-label font-semibold text-ink-900", scale)}>
      {money(reduced ? salePrice : price)}
    </span>
  );

  const was = reduced ? (
    <span
      key="was"
      className={cn(
        "font-label text-ink-500 line-through",
        size === "lg" ? "text-[1.05rem]" : "text-[0.875rem]",
      )}
    >
      {money(price)}
    </span>
  ) : null;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2", className)}>
      {strikeFirst && was ? [was, now] : [now, was]}
      {reduced && showBadge && (
        <span className="badge badge-berry">
          {f(t.product.save, { percent })}
        </span>
      )}
    </div>
  );
}

/* ---------- Rating ---------- */

export function ProductRating({
  rating,
  count,
  size = "sm",
  showCount = true,
}: {
  rating: number;
  count?: number;
  size?: "sm" | "md";
  showCount?: boolean;
}) {
  const { t, f } = useI18n();
  const star = size === "sm" ? "h-3 w-3" : "h-4 w-4";

  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center gap-[2px]"
        role="img"
        aria-label={`${t.product.rating}: ${rating.toFixed(1)} / 5`}
      >
        {[1, 2, 3, 4, 5].map((index) => (
          <Star
            key={index}
            className={cn(
              star,
              index <= Math.round(rating)
                ? "fill-gold-400 text-gold-400"
                : "text-ink-200",
            )}
            aria-hidden
          />
        ))}
      </div>
      {showCount && typeof count === "number" && (
        <span className="font-label text-[0.85rem] text-ink-600">
          {count === 1 ? t.product.oneReview : f(t.product.reviews, { count })}
        </span>
      )}
    </div>
  );
}

/* ---------- Quantity ---------- */

export function QuantitySelector({
  value,
  max,
  min = 1,
  onChange,
  size = "md",
}: {
  value: number;
  max: number;
  min?: number;
  onChange: (next: number) => void;
  size?: "sm" | "md";
}) {
  const { t } = useI18n();
  const box = size === "sm" ? "h-11 w-11 sm:h-9 sm:w-9" : "h-12 w-12 sm:h-11 sm:w-11";

  return (
    <div className="rounded-xs inline-flex items-center border border-ink-100 bg-white">
      <button
        type="button"
        className={cn(
          box,
          "grid place-items-center text-ink-700 transition-colors hover:text-gold-600 disabled:opacity-35",
        )}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={t.product.decreaseQuantity}
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <span
        className={cn(
          "min-w-10 text-center font-label text-[1rem] font-semibold tabular-nums text-ink-900",
          size === "sm" && "min-w-8 text-[0.92rem]",
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className={cn(
          box,
          "grid place-items-center text-ink-700 transition-colors hover:text-gold-600 disabled:opacity-35",
        )}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={t.product.increaseQuantity}
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

/* ---------- Empty and loading states ---------- */

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon?: ReactNode;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-section-sm text-center">
      {icon && (
        <span className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-gold-50 text-gold-500">
          {icon}
        </span>
      )}
      <h2 className="heading-sm">{title}</h2>
      {text && <p className="body-base mt-3 max-w-md">{text}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-[4/5] w-full rounded-card bg-ink-50" />
          <div className="mt-4 h-3.5 w-3/4 rounded-xs bg-ink-50" />
          <div className="mt-2 h-3.5 w-1/3 rounded-xs bg-ink-50" />
        </div>
      ))}
    </div>
  );
}

export function LoadingState({ label }: { label?: string }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink-600">
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-gold-300 border-t-transparent"
        aria-hidden
      />
      <span className="font-label text-[0.875rem] font-semibold uppercase tracking-wider2">
        {label ?? t.common.loading}
      </span>
    </div>
  );
}

/* ---------- Pagination ---------- */

export function Pagination({
  page,
  pageCount,
  onChange,
  className,
}: {
  page: number;
  pageCount: number;
  onChange: (next: number) => void;
  className?: string;
}) {
  const { t, f } = useI18n();
  if (pageCount <= 1) return null;

  /* The first page, the last, and the current one with a neighbour either
     side; everything else collapses into an ellipsis. */
  const pages: (number | "gap")[] = [];
  for (let index = 1; index <= pageCount; index += 1) {
    if (index === 1 || index === pageCount || Math.abs(index - page) <= 1) {
      pages.push(index);
    } else if (pages[pages.length - 1] !== "gap") {
      pages.push("gap");
    }
  }

  /* An ellipsis standing in for a single page saves no room — it is as wide as
     the number it hides — and costs the reader the one click that would have
     got them there. Four pages were being shown as "1 2 … 4", with no way to
     reach page 3 but to pass through another. Where a gap spans one page, put
     the page back. */
  for (let index = 0; index < pages.length; index += 1) {
    const before = pages[index - 1];
    const after = pages[index + 1];
    if (
      pages[index] === "gap" &&
      typeof before === "number" &&
      typeof after === "number" &&
      after - before === 2
    ) {
      pages[index] = before + 1;
    }
  }

  return (
    <nav
      aria-label={f(t.shop.page, { page, total: pageCount })}
      className={cn("flex flex-wrap items-center justify-center gap-2", className)}
    >
      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        <ChevronLeft className="flip-rtl h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">{t.shop.previous}</span>
      </button>

      {pages.map((entry, index) =>
        entry === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-ink-500" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            onClick={() => onChange(entry)}
            aria-current={entry === page ? "page" : undefined}
            className={cn(
              "h-11 min-w-11 rounded-xs px-2 font-label text-[0.9rem] font-semibold tabular-nums transition-colors sm:h-10 sm:min-w-10",
              entry === page
                ? "bg-ink-900 text-ivory"
                : "border border-ink-100 bg-white text-ink-700 hover:border-gold-400 hover:text-gold-700",
            )}
          >
            {entry}
          </button>
        ),
      )}

      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= pageCount}
      >
        <span className="hidden sm:inline">{t.shop.next}</span>
        <ChevronRight className="flip-rtl h-3.5 w-3.5" aria-hidden />
      </button>
    </nav>
  );
}
