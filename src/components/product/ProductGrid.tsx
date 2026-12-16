"use client";

import ProductCard from "@/components/product/ProductCard";
import { StaggerGroup, StaggerItem } from "@/components/ui/Reveal";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";

export default function ProductGrid({
  products,
  columns = 3,
  priorityCount = 0,
  className,
}: {
  products: Product[];
  columns?: 2 | 3 | 4;
  priorityCount?: number;
  className?: string;
}) {
  const columnClass = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  }[columns];

  return (
    <StaggerGroup
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12",
        columnClass,
        className,
      )}
    >
      {products.map((product, index) => (
        <StaggerItem key={product.id} index={index}>
          <ProductCard product={product} priority={index < priorityCount} />
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
