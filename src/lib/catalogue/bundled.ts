import { categories } from "@/data/categories";
import { ALL_SIZES, allColors, priceBounds, products } from "@/data/products";
import type { Catalogue } from "@/types";

/*
 * The catalogue that ships with the build, used only when the API cannot be
 * reached — a deployment with no database behind it, or XAMPP not running
 * locally. The storefront then renders exactly as it did before the API
 * existed rather than showing an empty shop.
 *
 * Imported by the server-side loader alone, so it stays out of the browser
 * bundle: the browser receives whatever the server actually rendered with.
 */
export function bundledCatalogue(): Catalogue {
  return {
    categories,
    colors: allColors,
    sizes: ALL_SIZES,
    products,
    priceBounds: priceBounds(),
    currency: "BDT",
  };
}
