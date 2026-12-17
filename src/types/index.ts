import type { Localized, Locale } from "@/i18n/config";
import type { CurrencyCode } from "@/i18n/currency";
import type { Dictionary } from "@/i18n/types";

/* ---------- Catalogue ---------- */

export type Size = "XS" | "S" | "M" | "L" | "XL" | "2XL" | "3XL";

export type ColorFamily = "jewel" | "pastel" | "neutral" | "dark";

export type ProductColor = {
  slug: string;
  name: Localized;
  hex: string;
  shadeHex: string;
  family: ColorFamily;
  /** Index into the product's image list shown when this colour is picked. */
  imageIndex: number;
};

export type ProductVariant = {
  sku: string;
  size: Size;
  colorSlug: string;
  stock: number;
};

export type Product = {
  id: string;
  slug: string;
  sku: string;
  name: Localized;
  shortDescription: Localized;
  description: Localized;
  categorySlug: string;
  subcategorySlug: string;
  images: string[];
  /** Amounts are held in the base currency and converted for display. */
  price: number;
  salePrice?: number;
  sizes: Size[];
  colors: ProductColor[];
  variants: ProductVariant[];
  fabric: Localized;
  fit: Localized;
  care: Localized;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  createdAt: string;
};

export type SubCategory = {
  slug: string;
  name: Localized;
  description: Localized;
};

export type Category = {
  slug: string;
  name: Localized;
  description: Localized;
  image: string;
  subcategories: SubCategory[];
};

/**
 * The whole catalogue as one value: what the API serves and what every
 * catalogue read in the app is answered from.
 */
export type Catalogue = {
  categories: Category[];
  colors: ProductColor[];
  sizes: Size[];
  products: Product[];
  priceBounds: { min: number; max: number };
  /** The currency the stored amounts are held in. */
  currency: string;
};

/* ---------- Cart & wishlist ---------- */

export type CartItem = {
  /** `${productId}:${size}:${colorSlug}` — keeps each variant its own line. */
  key: string;
  productId: string;
  slug: string;
  name: Localized;
  image: string;
  sku: string;
  size: Size;
  colorSlug: string;
  colorName: Localized;
  colorHex: string;
  /** Unit price actually charged, in the base currency. */
  price: number;
  /** List price when the item is reduced, in the base currency. */
  compareAtPrice?: number;
  quantity: number;
  maxStock: number;
};

export type WishlistItem = {
  productId: string;
  slug: string;
  addedAt: string;
};

/* ---------- Checkout & orders ---------- */

export type Customer = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

export type Address = {
  address: string;
  apartment?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
};

export type DeliveryMethodId = "standard" | "express";

/*
 * Cash on delivery is the only way to pay. No gateway is connected, so an
 * online option would be a button that cannot do anything.
 */
export type PaymentMethodId = "cod";

export type DeliveryMethod = {
  id: DeliveryMethodId;
  name: Localized;
  description: Localized;
  /** Flat fee in the base currency. */
  fee: number;
};

export type PaymentMethod = {
  id: PaymentMethodId;
  name: Localized;
  description: Localized;
};

export type OrderTotals = {
  subtotal: number;
  productDiscount: number;
  couponDiscount: number;
  shipping: number;
  total: number;
};

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

/** One step an order has passed through, as the shop recorded it. */
export type OrderEvent = {
  status: OrderStatus;
  note: string | null;
  at: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  placedAt: string;
  /** Where the order has reached, as stored by the shop. */
  status: OrderStatus;
  /** Every status it has passed through, oldest first. */
  history: OrderEvent[];
  items: CartItem[];
  customer: Customer;
  address: Address;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  couponCode?: string;
  totals: OrderTotals;
  /** The currency and language the order was placed in. */
  currency: CurrencyCode;
  locale: Locale;
  /** Email of the account that placed it, when one was signed in. */
  accountEmail?: string;
};

export type Coupon = {
  code: string;
  type: "percent" | "fixed" | "shipping";
  /** Percentage for `percent`, base-currency amount for `fixed`. */
  value: number;
  /** Minimum subtotal in the base currency. */
  minSubtotal?: number;
  /** Cap on the discount in the base currency. */
  maxDiscount?: number;
  description: Localized;
};

/* ---------- Accounts ---------- */

export type SavedAddress = {
  id: string;
  /** What the customer calls it: Home, Office, and so on. */
  label: string;
  fullName: string;
  phone: string;
  isDefault: boolean;
} & Address;

/** What the rest of the app sees: never the stored password digest. */
export type AccountProfile = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  createdAt: string;
  addresses: SavedAddress[];
};

/**
 * A stored demonstration account. `passwordDigest` is a SHA-256 hash, which
 * keeps plaintext out of browser storage — it is not a substitute for real
 * server-side authentication.
 */
export type StoredAccount = AccountProfile & {
  passwordDigest: string;
};

export type AuthResult =
  | { ok: true; account: AccountProfile }
  | { ok: false; reason: AuthFailure };

export type AuthFailure =
  | "email-taken"
  | "not-found"
  | "wrong-password"
  | "weak-password"
  | "unavailable";

/* ---------- Editorial pages ---------- */

/** A policy page whose body is maintained in the admin area. */
export type LegalDocument = {
  slug: string;
  title: Localized;
  intro: Localized;
  /** Placeholder sections until the admin supplies the real copy. */
  sections: { heading: Localized; body: Localized[] }[];
  updatedAt: string;
};

export type FaqEntry = {
  id: string;
  group: FaqGroup;
  question: Localized;
  answer: Localized;
};

export type FaqGroup = "orders" | "delivery" | "returns" | "products" | "account";

/** The social networks the storefront links to, and has a brand mark for. */
export type SocialName =
  | "instagram"
  | "facebook"
  | "whatsapp"
  | "youtube"
  | "twitter"
  | "linkedin";

/* ---------- Navigation ---------- */

/** Key into the `nav` section of the dictionary. */
export type NavLabelKey = keyof Dictionary["nav"];

export type NavItem = {
  labelKey: NavLabelKey;
  path: string;
  /** Category slug whose subcategories build the dropdown, when it has one. */
  categorySlug?: string;
};

/* ---------- Catalogue browsing ---------- */

/** How the results are laid out: as a grid of tiles or a column of rows. */
export type ProductView = "grid" | "list";

export type SortKey =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "best-selling"
  | "rating"
  | "discount";

export type ProductFilterState = {
  query: string;
  categories: string[];
  subcategories: string[];
  sizes: Size[];
  colors: string[];
  minPrice: number;
  maxPrice: number;
  /**
   * The star row the visitor picked, 1-5, or 0 for any. A product belongs to
   * the row its rating rounds to, so the number beside a row is exactly how
   * many products choosing it will show.
   */
  rating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  sort: SortKey;
};
