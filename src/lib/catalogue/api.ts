import type { Localized } from "@/i18n/config";
import type {
  Catalogue,
  Category,
  Product,
  ProductColor,
  ProductVariant,
  Size,
  SubCategory,
} from "@/types";

/*
 * Reads the catalogue from the PHP API in /api. The payload is checked field by
 * field rather than cast: a half-built response should fail loudly here, where
 * the loader can fall back, instead of surfacing as a blank product page.
 */

export const CATALOGUE_API_URL = (
  process.env.CATALOGUE_API_URL ?? "http://localhost/labibanextjs/api"
).replace(/\/+$/, "");

/** How long a built page may serve the catalogue before reading it again. */
const REVALIDATE_SECONDS = Number.parseInt(
  process.env.CATALOGUE_REVALIDATE ?? "60",
  10,
);

const SIZES: readonly Size[] = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const FAMILIES = ["jewel", "pastel", "neutral", "dark"] as const;
class ShapeError extends Error {
  constructor(path: string, expected: string, got: unknown) {
    super(`${path}: expected ${expected}, got ${JSON.stringify(got)?.slice(0, 80)}`);
    this.name = "ShapeError";
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function object(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) throw new ShapeError(path, "an object", value);
  return value;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new ShapeError(path, "an array", value);
  return value;
}

function text(value: unknown, path: string): string {
  if (typeof value !== "string") throw new ShapeError(path, "a string", value);
  return value;
}

function count(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ShapeError(path, "a number", value);
  }
  return value;
}

function flag(value: unknown, path: string): boolean {
  if (typeof value !== "boolean") throw new ShapeError(path, "true or false", value);
  return value;
}

/*
 * English is required; the rest are filled in per language from the admin
 * side, so a language the shop has not translated yet simply arrives empty and
 * `pick` falls back to English.
 */
function optionalText(value: unknown, path: string): string {
  return value === null || value === undefined ? "" : text(value, path);
}

function localized(value: unknown, path: string): Localized {
  const record = object(value, path);
  return {
    en: text(record.en, `${path}.en`),
    ar: optionalText(record.ar, `${path}.ar`),
    bn: optionalText(record.bn, `${path}.bn`),
    ur: optionalText(record.ur, `${path}.ur`),
    hi: optionalText(record.hi, `${path}.hi`),
  };
}

function size(value: unknown, path: string): Size {
  const code = text(value, path);
  if (!SIZES.includes(code as Size)) {
    throw new ShapeError(path, `one of ${SIZES.join(", ")}`, value);
  }
  return code as Size;
}

function color(value: unknown, path: string): ProductColor {
  const record = object(value, path);
  const family = text(record.family, `${path}.family`);

  if (!FAMILIES.includes(family as (typeof FAMILIES)[number])) {
    throw new ShapeError(`${path}.family`, `one of ${FAMILIES.join(", ")}`, family);
  }

  return {
    slug: text(record.slug, `${path}.slug`),
    name: localized(record.name, `${path}.name`),
    hex: text(record.hex, `${path}.hex`),
    shadeHex: text(record.shadeHex, `${path}.shadeHex`),
    family: family as ProductColor["family"],
    imageIndex: count(record.imageIndex, `${path}.imageIndex`),
  };
}

function variant(value: unknown, path: string): ProductVariant {
  const record = object(value, path);

  return {
    sku: text(record.sku, `${path}.sku`),
    size: size(record.size, `${path}.size`),
    colorSlug: text(record.colorSlug, `${path}.colorSlug`),
    stock: count(record.stock, `${path}.stock`),
  };
}

function product(value: unknown, path: string): Product {
  const record = object(value, path);

  const result: Product = {
    id: text(record.id, `${path}.id`),
    slug: text(record.slug, `${path}.slug`),
    sku: text(record.sku, `${path}.sku`),
    name: localized(record.name, `${path}.name`),
    shortDescription: localized(record.shortDescription, `${path}.shortDescription`),
    description: localized(record.description, `${path}.description`),
    categorySlug: text(record.categorySlug, `${path}.categorySlug`),
    subcategorySlug: text(record.subcategorySlug, `${path}.subcategorySlug`),
    images: array(record.images, `${path}.images`).map((image, i) =>
      text(image, `${path}.images[${i}]`),
    ),
    price: count(record.price, `${path}.price`),
    sizes: array(record.sizes, `${path}.sizes`).map((value, i) =>
      size(value, `${path}.sizes[${i}]`),
    ),
    colors: array(record.colors, `${path}.colors`).map((value, i) =>
      color(value, `${path}.colors[${i}]`),
    ),
    variants: array(record.variants, `${path}.variants`).map((value, i) =>
      variant(value, `${path}.variants[${i}]`),
    ),
    fabric: localized(record.fabric, `${path}.fabric`),
    fit: localized(record.fit, `${path}.fit`),
    care: localized(record.care, `${path}.care`),
    rating: count(record.rating, `${path}.rating`),
    reviewCount: count(record.reviewCount, `${path}.reviewCount`),
    isFeatured: flag(record.isFeatured, `${path}.isFeatured`),
    isNewArrival: flag(record.isNewArrival, `${path}.isNewArrival`),
    isBestSeller: flag(record.isBestSeller, `${path}.isBestSeller`),
    createdAt: text(record.createdAt, `${path}.createdAt`),
  };

  /* Absent rather than null when the style is not reduced. */
  if (record.salePrice !== undefined && record.salePrice !== null) {
    result.salePrice = count(record.salePrice, `${path}.salePrice`);
  }

  if (result.images.length === 0) {
    throw new ShapeError(`${path}.images`, "at least one image", record.images);
  }

  return result;
}

function subcategory(value: unknown, path: string): SubCategory {
  const record = object(value, path);

  return {
    slug: text(record.slug, `${path}.slug`),
    name: localized(record.name, `${path}.name`),
    description: localized(record.description, `${path}.description`),
  };
}

function category(value: unknown, path: string): Category {
  const record = object(value, path);

  return {
    slug: text(record.slug, `${path}.slug`),
    name: localized(record.name, `${path}.name`),
    description: localized(record.description, `${path}.description`),
    image: text(record.image, `${path}.image`),
    subcategories: array(record.subcategories, `${path}.subcategories`).map((value, i) =>
      subcategory(value, `${path}.subcategories[${i}]`),
    ),
  };
}

export function parseCatalogue(payload: unknown): Catalogue {
  const body = object(payload, "response");
  const data = object(body.data, "response.data");
  const bounds = object(data.priceBounds, "data.priceBounds");

  const catalogue: Catalogue = {
    categories: array(data.categories, "data.categories").map((value, i) =>
      category(value, `data.categories[${i}]`),
    ),
    colors: array(data.colors, "data.colors").map((value, i) =>
      color(value, `data.colors[${i}]`),
    ),
    sizes: array(data.sizes, "data.sizes").map((value, i) =>
      size(value, `data.sizes[${i}]`),
    ),
    products: array(data.products, "data.products").map((value, i) =>
      product(value, `data.products[${i}]`),
    ),
    priceBounds: {
      min: count(bounds.min, "data.priceBounds.min"),
      max: count(bounds.max, "data.priceBounds.max"),
    },
    currency: text(data.currency, "data.currency"),
  };

  if (catalogue.products.length === 0) {
    throw new ShapeError("data.products", "at least one product", []);
  }

  if (catalogue.categories.length === 0) {
    throw new ShapeError("data.categories", "at least one category", []);
  }

  /* Every product must point at a range the payload actually describes. */
  const ranges = new Set(
    catalogue.categories.flatMap((category) =>
      category.subcategories.map((sub) => `${category.slug}/${sub.slug}`),
    ),
  );

  for (const item of catalogue.products) {
    const range = `${item.categorySlug}/${item.subcategorySlug}`;

    if (!ranges.has(range)) {
      throw new ShapeError(`product "${item.slug}"`, "a known category range", range);
    }
  }

  return catalogue;
}

/**
 * How long one attempt may take. A host that refuses the connection fails in
 * milliseconds, but one that accepts it and then goes quiet would otherwise
 * stall every page of a build, so the attempt is capped and the caller falls
 * back to the bundled catalogue instead.
 */
const TIMEOUT_MS = 5000;

/** Fetches and validates the catalogue. Throws if the API cannot answer. */
export async function fetchCatalogue(): Promise<Catalogue> {
  const response = await fetch(`${CATALOGUE_API_URL}/catalogue`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: {
      revalidate: Number.isFinite(REVALIDATE_SECONDS) ? REVALIDATE_SECONDS : 60,
    },
  });

  if (!response.ok) {
    throw new Error(`catalogue API answered ${response.status}`);
  }

  return parseCatalogue(await response.json());
}
