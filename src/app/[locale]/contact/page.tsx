import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { getDictionary } from "@/i18n";
import { resolveLocale } from "@/i18n/config";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { site } from "@/lib/site";
import { pick } from "@/i18n/config";

/* The shop's position. `output=embed` is the frame Google serves without a
   key; the plain URL is what the link opens. */
const MAP_COORDS = "24.642135,46.7148212";
const MAP_LINK = `https://www.google.com/maps?q=${MAP_COORDS}&z=17`;
const MAP_EMBED = `${MAP_LINK}&output=embed`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.meta.contactTitle,
    description: t.meta.contactDescription,
    alternates: { canonical: `/${locale}/contact` },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  const details = [
    {
      icon: <Phone className="h-4 w-4" aria-hidden />,
      label: t.contact.phone,
      value: site.phone,
      href: `tel:${site.phone.replace(/\s/g, "")}`,
      ltr: true,
    },
    {
      icon: <Mail className="h-4 w-4" aria-hidden />,
      label: t.contact.email,
      value: site.email,
      href: `mailto:${site.email}`,
      ltr: true,
    },
    {
      icon: <MapPin className="h-4 w-4" aria-hidden />,
      label: t.contact.address,
      value: site.address,
    },
    {
      icon: <Clock className="h-4 w-4" aria-hidden />,
      label: t.contact.hours,
      value: pick(site.hours, locale),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={t.nav.contact}
        title={t.contact.title}
        text={t.contact.text}
        crumbs={[{ label: t.common.home, to: "/" }, { label: t.contact.title }]}
      />

      <section className="container-lx py-section">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          {/* Details */}
          <div>
            <h2 className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.contact.details}
            </h2>

            <ul className="mt-6 space-y-6">
              {details.map((detail) => (
                <li key={detail.label} className="flex gap-4">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-600">
                    {detail.icon}
                  </span>
                  <span>
                    <span className="block font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-600">
                      {detail.label}
                    </span>
                    {detail.href ? (
                      <a
                        href={detail.href}
                        dir={detail.ltr ? "ltr" : undefined}
                        className="mt-1 block text-[1rem] text-ink-800 transition-colors hover:text-gold-700"
                      >
                        {detail.value}
                      </a>
                    ) : (
                      <span className="mt-1 block text-[1rem] text-ink-800">
                        {detail.value}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <h2 className="mt-10 font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.contact.followUs}
            </h2>
            {/* The mark alone. The network is still named, for a screen
                reader and on hover, but not set in type beside the icon. */}
            <ul className="mt-4 flex flex-wrap items-center gap-2.5">
              {site.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="grid h-11 w-11 place-items-center rounded-full bg-gold-500 text-ink-900 transition-colors duration-250 hover:bg-ink-900 hover:text-gold-400"
                  >
                    <SocialIcon name={social.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <ContactForm />
        </div>

        {/* The shop on a map. The frame is loaded lazily and carries a title,
            because an untitled iframe is an unlabelled landmark; the link
            beneath it is for anyone who would rather have directions than an
            embedded map. */}
        <div className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.contact.findUs}
            </h2>
            <a
              href={MAP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-label text-[0.8125rem] font-semibold uppercase tracking-wider2 text-gold-700 transition-colors hover:text-ink-900"
            >
              {t.contact.openInMaps}
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          </div>

          {/* A square frame, centred. Full width it would be a 3:1 letterbox
              however tall it got; capped and square it shows as much north and
              south of the shop as it does either side. */}
          <div className="media-frame mx-auto mt-5 aspect-square w-full max-w-[42rem] border border-ink-100">
            <iframe
              src={`${MAP_EMBED}&hl=${locale}`}
              title={t.contact.mapTitle}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </section>
    </>
  );
}
