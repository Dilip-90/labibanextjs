"use client";

import { setCatalogue } from "@/lib/catalogue/store";
import type { Catalogue } from "@/types";

/**
 * Hands the browser the same catalogue the server rendered with.
 *
 * The assignment happens in the component body, not an effect, so the
 * catalogue is in place before any child renders — a product card asking for
 * its sizes, or the header's type-ahead searching, both find it already there.
 * Because it is the identical payload the server used, the first client render
 * matches the server's HTML and nothing re-flows.
 */
export default function CatalogueProvider({
  catalogue,
  children,
}: {
  catalogue: Catalogue;
  children: React.ReactNode;
}) {
  setCatalogue(catalogue);

  return <>{children}</>;
}
