"use client";

import { ButtonLink } from "@/components/ui/Button";
import ProductCard from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaggerGroup, StaggerItem } from "@/components/ui/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";

export default function ProductRail({
  eyebrow,
  title,
  text,
  products,
  viewAllTo,
  tone = "light",
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  products: Product[];
  viewAllTo?: string;
  tone?: "light" | "tint";
}) {
  const { t, path } = useI18n();
  if (products.length === 0) return null;

  return (
    <section className={cn("py-section", tone === "tint" && "bg-gold-50/50")}>
      <div className="container-lx">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          text={text}
          align="start"
          action={
            viewAllTo && (
              <ButtonLink href={path(viewAllTo)} variant="outline" size="sm">
                {t.nav.viewAll}
              </ButtonLink>
            )
          }
        />

        <StaggerGroup className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
          {products.map((product, index) => (
            <StaggerItem key={product.id} index={index}>
              <ProductCard
                product={product}
                sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 50vw"
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
