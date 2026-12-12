import type { Localized } from "@/i18n/config";

export type Country = {
  code: string;
  name: Localized;
};

/** Countries the storefront delivers to, shown in the checkout address form. */
export const countries: Country[] = [
  {
    code: "SA",
    name: { en: "Saudi Arabia", ar: "السعودية", bn: "সৌদি আরব" },
  },
  {
    code: "AE",
    name: { en: "United Arab Emirates", ar: "الإمارات العربية المتحدة", bn: "সংযুক্ত আরব আমিরাত" },
  },
  {
    code: "QA",
    name: { en: "Qatar", ar: "قطر", bn: "কাতার" },
  },
  {
    code: "KW",
    name: { en: "Kuwait", ar: "الكويت", bn: "কুয়েত" },
  },
  {
    code: "OM",
    name: { en: "Oman", ar: "عُمان", bn: "ওমান" },
  },
  {
    code: "BH",
    name: { en: "Bahrain", ar: "البحرين", bn: "বাহরাইন" },
  },
  {
    code: "BD",
    name: { en: "Bangladesh", ar: "بنغلاديش", bn: "বাংলাদেশ" },
  },
];
