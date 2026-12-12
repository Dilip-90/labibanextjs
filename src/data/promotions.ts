import type { Coupon } from "@/types";

/** Discount codes accepted at checkout. Amounts are in the base currency. */
export const coupons: Coupon[] = [
  {
    code: "LABIBA10",
    type: "percent",
    value: 10,
    maxDiscount: 1000,
    description: {
      en: "10% off your order, up to a 1,000 discount.",
      ar: "خصم ١٠٪ على طلبك، بحد أقصى ١٠٠٠.",
      bn: "অর্ডারে ১০% ছাড়, সর্বোচ্চ ১,০০০ পর্যন্ত।",
    },
  },
  {
    code: "WELCOME15",
    type: "percent",
    value: 15,
    minSubtotal: 5000,
    maxDiscount: 1500,
    description: {
      en: "15% off orders over 5,000, up to a 1,500 discount.",
      ar: "خصم ١٥٪ على الطلبات التي تزيد على ٥٠٠٠، بحد أقصى ١٥٠٠.",
      bn: "৫,০০০ এর বেশি অর্ডারে ১৫% ছাড়, সর্বোচ্চ ১,৫০০ পর্যন্ত।",
    },
  },
  {
    code: "FLAT500",
    type: "fixed",
    value: 500,
    minSubtotal: 4000,
    description: {
      en: "500 off orders over 4,000.",
      ar: "خصم ٥٠٠ على الطلبات التي تزيد على ٤٠٠٠.",
      bn: "৪,০০০ এর বেশি অর্ডারে ৫০০ ছাড়।",
    },
  },
  {
    code: "FREESHIP",
    type: "shipping",
    value: 0,
    description: {
      en: "Free delivery on this order.",
      ar: "توصيل مجاني لهذا الطلب.",
      bn: "এই অর্ডারে ফ্রি ডেলিভারি।",
    },
  },
];
