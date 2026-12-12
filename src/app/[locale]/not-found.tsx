import Link from "next/link";
import { getDictionary } from "@/i18n";
import { defaultLocale, href } from "@/i18n/config";

/*
 * Rendered for any unmatched path inside a locale. The locale segment is not
 * available to a not-found boundary, so this falls back to the default
 * language rather than guessing.
 */
export default function NotFound() {
  const t = getDictionary(defaultLocale);

  return (
    <div className="container-lx flex min-h-[60vh] flex-col items-center justify-center py-section text-center">
      <p className="font-display text-[clamp(4rem,14vw,8rem)] font-light leading-none text-gold-200">
        404
      </p>
      <h1 className="heading-md mt-4">{t.notFound.title}</h1>
      <p className="body-base mt-4 max-w-md">{t.notFound.text}</p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={href(defaultLocale, "/")} className="btn btn-gold btn-lg">
          {t.notFound.backHome}
        </Link>
        <Link
          href={href(defaultLocale, "/shop")}
          className="btn btn-outline btn-lg"
        >
          {t.notFound.browseShop}
        </Link>
      </div>
    </div>
  );
}
