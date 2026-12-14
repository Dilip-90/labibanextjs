"use client";

import { SocialIcon } from "@/components/ui/SocialIcon";
import { useI18n } from "@/i18n/LocaleProvider";
import { site } from "@/lib/site";

/*
 * The floating WhatsApp button, on the trailing edge of the window.
 *
 * It sits below the header and well below the cart drawer and any modal, so
 * it never covers a dialog, and it is pushed clear of the home indicator on a
 * phone by the safe-area inset. The number it opens is the one the footer
 * shows, so the shop never offers two WhatsApp lines.
 *
 * The green is WhatsApp's darker brand green, not the bright #25D366. A white
 * glyph on the bright green measures 1.98:1, under the 3:1 a meaningful icon
 * needs; on this one it measures 4.14:1, and the button still reads as
 * WhatsApp.
 */
export default function WhatsAppButton() {
  const { t } = useI18n();

  return (
    <a
      href={site.whatsapp.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${t.nav.whatsappChat}: ${site.whatsapp.display}`}
      title={`${t.nav.whatsappChat} ${site.whatsapp.display}`}
      className="group fixed bottom-5 end-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#128C7E] text-white shadow-lift transition-transform duration-250 ease-premium [@media(hover:hover)]:hover:scale-105"
      style={{
        insetBlockEnd: "calc(1.25rem + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <SocialIcon name="whatsapp" className="h-7 w-7" />
    </a>
  );
}
