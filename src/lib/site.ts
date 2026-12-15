import type { Localized } from "@/i18n/config";
import type { SocialName } from "@/types";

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
  /* The networks the shop is followed on. WhatsApp is not here: it is a way of
     reaching the shop, not of following it, so it sits with the other contact
     routes in the footer instead. */
  socials: [
    { label: "YouTube", icon: "youtube", href: "https://www.youtube.com/" },
    { label: "Facebook", icon: "facebook", href: "https://www.facebook.com/" },
    { label: "X", icon: "twitter", href: "https://x.com/" },
    { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/" },
    { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/" },
  ] satisfies { label: string; icon: SocialName; href: string }[],
  /* The WhatsApp line, shown on the floating button and in the footer, so the
     shop never offers two different numbers for the same channel. */
  whatsapp: {
    display: "+971 55 516 4774",
    href: "https://wa.me/971555164774",
  },
};

export const PRODUCTS_PER_PAGE = 9;
