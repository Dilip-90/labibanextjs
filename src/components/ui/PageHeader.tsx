import { Breadcrumb, type Crumb } from "@/components/ui/Primitives";

export function PageHeader({
  eyebrow,
  title,
  text,
  crumbs,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  crumbs?: Crumb[];
}) {
  return (
    <header className="border-b border-ink-100 bg-gold-50/60">
      <div className="container-lx py-10 sm:py-14">
        {crumbs && crumbs.length > 0 && (
          <div className="mb-6">
            <Breadcrumb items={crumbs} />
          </div>
        )}
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="heading-lg">{title}</h1>
        {text && <p className="body-lg mt-4 max-w-2xl">{text}</p>}
      </div>
    </header>
  );
}
