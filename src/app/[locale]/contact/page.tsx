import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { getDictionary } from "@/i18n";
import { resolveLocale } from "@/i18n/config";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { site } from "@/lib/site";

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
      value: site.hours[locale],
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

      <section className="container-lx py-section-sm">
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
            <ul className="mt-4 flex flex-wrap gap-3">
              {site.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tab tab-pill gap-2.5 hover:border-gold-400 hover:bg-gold-50 hover:text-gold-700"
                  >
                    <SocialIcon name={social.icon} className="h-4 w-4" />
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <ContactForm />
        </div>
      </section>
    </>
  );
}
