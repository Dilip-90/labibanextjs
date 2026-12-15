"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "gold"
  | "outline"
  | "outline-light"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

const variantClass: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  gold: "btn-gold",
  outline: "btn-outline",
  "outline-light": "btn-outline-light",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "btn-sm",
  md: "btn-md",
  lg: "btn-lg",
};

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  /**
   * The trailing arrow. On by default for the two variants that are calls to
   * action — the ink and gold fills — and off for the rest, because an arrow
   * on "Cancel" or "Remove" points nowhere. Pass it explicitly to override.
   */
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** The variants that move the visitor forward, and so carry the arrow. */
const CTA_VARIANTS: ButtonVariant[] = ["primary", "gold"];

function showsArrow(variant: ButtonVariant, arrow?: boolean): boolean {
  return arrow ?? CTA_VARIANTS.includes(variant);
}

function Arrow() {
  return <ArrowRight className="btn-arrow h-4 w-4 shrink-0" aria-hidden />;
}

type ButtonProps = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    fullWidth,
    loading,
    arrow,
    className,
    children,
    disabled,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "btn",
        variantClass[variant],
        sizeClass[size],
        fullWidth && "w-full",
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
      {!loading && showsArrow(variant, arrow) && <Arrow />}
    </button>
  );
});

type ButtonLinkProps = BaseProps &
  Omit<React.ComponentProps<typeof Link>, "children" | "className">;

export function ButtonLink({
  variant = "primary",
  size = "md",
  fullWidth,
  arrow,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={cn("btn", variantClass[variant], sizeClass[size], fullWidth && "w-full", className)}
      {...rest}
    >
      {children}
      {showsArrow(variant, arrow) && <Arrow />}
    </Link>
  );
}
