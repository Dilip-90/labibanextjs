import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "center",
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "start" | "center";
  action?: ReactNode;
  className?: string;
}) {
  const centred = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        centred
          ? "items-center text-center"
          : "items-start gap-6 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className={cn(centred ? "flex flex-col items-center" : "")}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="heading-md">{title}</h2>
        {text && (
          <p className={cn("body-base mt-3", centred && "max-w-xl")}>{text}</p>
        )}
        {centred && <div className="rule-gold mt-6 w-24" />}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
