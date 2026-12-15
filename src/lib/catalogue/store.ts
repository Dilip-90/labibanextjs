import type { Catalogue } from "@/types";

/*
 * The catalogue currently in play.
 *
 * Reads throughout the app are synchronous — a product card asks for a
 * product's sizes while it renders, and the header's type-ahead searches as the
 * shopper types. Holding the catalogue here keeps those reads synchronous while
 * the data itself comes from the database:
 *
 *   - on the server, `ensureCatalogue()` fetches it and sets it before anything
 *     renders;
 *   - in the browser, `CatalogueProvider` sets it from the same payload the
 *     server rendered with, so both sides agree and nothing re-flows.
 */

const EMPTY: Catalogue = {
  categories: [],
  colors: [],
  sizes: [],
  products: [],
  priceBounds: { min: 0, max: 0 },
  currency: "BDT",
};

let active: Catalogue = EMPTY;

export function setCatalogue(catalogue: Catalogue): void {
  active = catalogue;
}

export function getCatalogue(): Catalogue {
  return active;
}

/** True once a real catalogue has been loaded. */
export function hasCatalogue(): boolean {
  return active.products.length > 0;
}
