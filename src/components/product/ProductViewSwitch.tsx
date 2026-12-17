"use client";

import { LayoutGrid, Rows3 } from "lucide-react";
import { useI18n } from "@/i18n/LocaleProvider";
import type { ProductView } from "@/types";
import { cn } from "@/lib/utils";

/*
 * Grid or list, as a pair of buttons rather than a dropdown: there are two
 * choices and each has a picture, so a menu would hide behind a click what a
 * glance can already take in.
 *
 * It is a radio group, not two toggles — exactly one layout is in use at any
 * time, and that is what `aria-checked` on a `radio` says.
 */
export default function ProductViewSwitch({
  value,
  onChange,
}: {
  value: ProductView;
  onChange: (view: ProductView) => void;
}) {
  const { t } = useI18n();

  const options: { key: ProductView; label: string; icon: typeof LayoutGrid }[] = [
    { key: "grid", label: t.shop.viewGrid, icon: LayoutGrid },
    { key: "list", label: t.shop.viewList, icon: Rows3 },
  ];

  return (
    <div
      role="radiogroup"
      aria-label={t.shop.view}
      className="flex items-center rounded-xs border border-ink-200 bg-white p-0.5"
    >
      {options.map(({ key, label, icon: Icon }) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => onChange(key)}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-xs transition-colors duration-250 ease-premium",
              active
                ? "bg-ink-900 text-ivory"
                : "text-ink-500 hover:bg-ivory hover:text-ink-900",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
