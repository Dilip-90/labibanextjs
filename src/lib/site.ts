import type { Localized } from "@/i18n/config";

export const site = {
  name: "Labiba Fashion",
  phone: "+880 1700 112233",
  email: "hello@labibafashion.com",
  address: "House 42, Road 11, Banani, Dhaka 1213, Bangladesh",
  hours: {
    en: "Saturday to Thursday, 10:00 – 20:00",
    ar: "من السبت إلى الخميس، ١٠:٠٠ – ٢٠:٠٠",
    bn: "শনিবার থেকে বৃহস্পতিবার, ১০:০০ – ২০:০০",
  } satisfies Localized,
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "Facebook", href: "https://www.facebook.com/" },
    { label: "WhatsApp", href: "https://wa.me/8801700112233" },
  ],
  paymentMethods: ["Visa", "Mastercard", "mada", "bKash", "Cash on delivery"],
};

export const PRODUCTS_PER_PAGE = 9;
