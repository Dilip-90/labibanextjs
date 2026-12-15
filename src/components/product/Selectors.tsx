"use client";

import { Check } from "lucide-react";
import { useI18n } from "@/i18n/LocaleProvider";
import type { ProductColor, Size } from "@/types";
import { cn } from "@/lib/utils";
import { pick } from "@/i18n/config";

export function ColorSwatch({
  color,
  selected,
  disabled,
  size = "md",
  onSelect,
}: {
  color: ProductColor;
  selected?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
  onSelect?: () => void;
}) {
  const { locale } = useI18n();
  const box = size === "sm" ? "h-5 w-5" : "h-8 w-8 sm:h-7 sm:w-7";

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      title={pick(color.name, locale)}
      aria-label={pick(color.name, locale)}
      aria-pressed={selected}
      className={cn(
        "relative grid place-items-center rounded-full transition-all duration-250 ease-premium",
        size === "sm" ? "h-7 w-7" : "h-11 w-11 sm:h-9 sm:w-9",
        selected
          ? "ring-1 ring-gold-500 ring-offset-2 ring-offset-ivory"
          : "ring-1 ring-ink-100 hover:ring-gold-300",
        disabled && "cursor-not-allowed opacity-35",
      )}
    >
      <span
        className={cn("block rounded-full", box)}
        style={{
          background: `linear-gradient(135deg, ${color.hex} 0%, ${color.shadeHex} 100%)`,
        }}
      />
      {selected && (
        <Check
          className="absolute h-3 w-3 text-white mix-blend-difference"
          aria-hidden
        />
      )}
      {disabled && (
        <span
          aria-hidden
          className="absolute h-[1px] w-full rotate-45 bg-berry-500/70"
        />
      )}
    </button>
  );
}

export function ColorSelector({
  colors,
  value,
  available,
  onChange,
  showLabel = true,
}: {
  colors: ProductColor[];
  value: string | null;
  /** Colour slugs that still have stock; others are shown struck through. */
  available?: string[];
  onChange: (slug: string) => void;
  showLabel?: boolean;
}) {
  const { t, locale } = useI18n();
  const selected = colors.find((color) => color.slug === value);

  return (
    <div>
      {showLabel && (
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <span className="font-label text-[0.8rem] uppercase tracking-wider2 text-ink-600">
            {t.product.colour}
          </span>
          <span className="text-[0.9rem] text-ink-500">
            {selected ? pick(selected.name, locale) : t.product.selectColour}
          </span>
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        {colors.map((color) => (
          <ColorSwatch
            key={color.slug}
            color={color}
            selected={color.slug === value}
            disabled={available ? !available.includes(color.slug) : false}
            onSelect={() => onChange(color.slug)}
          />
        ))}
      </div>
    </div>
  );
}

export function SizeSelector({
  sizes,
  value,
  available,
  onChange,
  showLabel = true,
}: {
  sizes: Size[];
  value: Size | null;
  /** Sizes that still have stock; others are disabled. */
  available?: Size[];
  onChange: (size: Size) => void;
  showLabel?: boolean;
}) {
  const { t } = useI18n();

  return (
    <div>
      {showLabel && (
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <span className="font-label text-[0.8rem] uppercase tracking-wider2 text-ink-600">
            {t.product.size}
          </span>
          <span className="text-[0.9rem] text-ink-500">
            {value ?? t.product.selectSize}
          </span>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => {
          const disabled = available ? !available.includes(size) : false;
          const selected = size === value;
          return (
            <button
              key={size}
              type="button"
              onClick={() => onChange(size)}
              disabled={disabled}
              aria-pressed={selected}
              className={cn(
                "h-11 min-w-[2.75rem] border px-3 font-label text-[0.8125rem] sm:h-10 transition-all duration-250 ease-premium",
                selected
                  ? "border-ink-900 bg-ink-900 text-ivory"
                  : "border-ink-100 bg-white text-ink-700 hover:border-gold-400 hover:text-gold-700",
                disabled &&
                  "cursor-not-allowed border-ink-100 bg-ink-50 text-ink-400 line-through hover:border-ink-100 hover:text-ink-400",
              )}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
