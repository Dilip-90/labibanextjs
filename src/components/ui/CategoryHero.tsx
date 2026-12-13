import Image from "next/image";
import { Breadcrumb, type Crumb } from "@/components/ui/Primitives";

export function CategoryHero({
  eyebrow,
  title,
  text,
  image,
  crumbs,
  productCount,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  image: string;
  crumbs?: Crumb[];
  productCount?: string;
}) {
  return (
    <header className="relative isolate overflow-hidden rounded-card bg-ink-900">
      <Image
        src={image}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/70 to-ink-900/40" />

      <div className="container-lx relative py-14 sm:py-20 lg:py-24">
        {crumbs && crumbs.length > 0 && (
          <div className="mb-6">
            <Breadcrumb items={crumbs} light />
          </div>
        )}
        {eyebrow && <p className="eyebrow mb-3 text-gold-300">{eyebrow}</p>}
        <h1 className="heading-lg text-ivory">{title}</h1>
        {text && <p className="body-lg mt-4 max-w-2xl text-ivory/85">{text}</p>}
        {productCount && (
          <p className="mt-6 font-label text-[0.84rem] font-semibold uppercase tracking-wider2 text-gold-300">
            {productCount}
          </p>
        )}
      </div>
    </header>
  );
}
