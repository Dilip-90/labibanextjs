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
 * #25D366 is WhatsApp's own brand green. A white glyph on it measures only
 * 1.98:1 on its own, so the deeper brand green rings the button and outlines
 * the glyph: the fill stays official and the mark still reads.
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
      className="group fixed bottom-5 end-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift ring-2 ring-[#128C7E] transition-transform duration-250 ease-premium [@media(hover:hover)]:hover:scale-105"
      style={{
        insetBlockEnd: "calc(1.25rem + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <SocialIcon
        name="whatsapp"
        className="h-7 w-7 [filter:drop-shadow(0_0_1px_#128C7E)]"
      />
    </a>
  );
}
