import type { NavItem } from "@/types";

/** Header navigation. Women and Men open a dropdown of their subcategories. */
export const primaryNav: NavItem[] = [
  { labelKey: "home", path: "/" },
  { labelKey: "shop", path: "/shop" },
  { labelKey: "women", path: "/category/women", categorySlug: "women" },
  { labelKey: "men", path: "/category/men", categorySlug: "men" },
  { labelKey: "about", path: "/about" },
  { labelKey: "contact", path: "/contact" },
];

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
