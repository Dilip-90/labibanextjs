import type { NavItem } from "@/types";

/*
 * The main menu row. The women's and men's ranges are not here: they live in
 * the search bar's scope menu and in the slide-out menu, both of which can show
 * their subcategories, which a flat row cannot.
 */
export const primaryNav: NavItem[] = [
  { labelKey: "home", path: "/" },
  { labelKey: "shop", path: "/shop" },
  { labelKey: "about", path: "/about" },
  { labelKey: "contact", path: "/contact" },
];

/** The two ranges, for menus that can show their subcategories. */
export const categoryNav: NavItem[] = [
  { labelKey: "women", path: "/category/women", categorySlug: "women" },
  { labelKey: "men", path: "/category/men", categorySlug: "men" },
];

/*
 * The slide-out menu, which has room for the ranges and can expand their
 * subcategories, so it carries both desktop header rows in one list. The
 * ranges sit next to the shop rather than at the end, which is where a flat
 * concatenation would have put them.
 */
export const mobileNav: NavItem[] = primaryNav.flatMap((item) =>
  item.labelKey === "shop" ? [item, ...categoryNav] : [item],
);

export const footerShopLinks: NavItem[] = [
  { labelKey: "allProducts", path: "/shop" },
  { labelKey: "newIn", path: "/shop?sort=newest" },
  { labelKey: "onSale", path: "/shop?availability=on-sale" },
  { labelKey: "women", path: "/category/women" },
  { labelKey: "men", path: "/category/men" },
];

export const footerHelpLinks: NavItem[] = [
  { labelKey: "about", path: "/about" },
  { labelKey: "contact", path: "/contact" },
  { labelKey: "faq", path: "/faq" },
  { labelKey: "account", path: "/account" },
  { labelKey: "myOrders", path: "/account/orders" },
];

/** Policy pages, maintained from the admin area. */
export const footerLegalLinks: NavItem[] = [
  { labelKey: "privacyPolicy", path: "/privacy-policy" },
  { labelKey: "termsConditions", path: "/terms-conditions" },
  { labelKey: "returnPolicy", path: "/return-exchange-policy" },
  { labelKey: "shippingPolicy", path: "/shipping-delivery-policy" },
];
