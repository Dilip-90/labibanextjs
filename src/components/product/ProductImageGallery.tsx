"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useI18n } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

export default function ProductImageGallery({
  images,
  alt,
  index,
  onIndexChange,
}: {
  images: string[];
  alt: string;
  index: number;
  onIndexChange: (next: number) => void;
}) {
  const { t, f } = useI18n();
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const frame = useRef<HTMLDivElement>(null);

  const total = images.length;
  const go = (next: number) => onIndexChange((next + total) % total);

  /* Zoom follows a real pointer only, so a tap cannot leave the image scaled. */
  const canHover = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const onMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const box = frame.current?.getBoundingClientRect();
    if (!box) return;
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={frame}
        className="group relative aspect-[4/5] w-full overflow-hidden rounded-card bg-ink-50"
        onMouseEnter={() => setZoom(canHover())}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={onMove}
      >
        <Image
          key={images[index]}
          src={images[index]}
          alt={alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          style={{ transformOrigin: origin }}
          className={cn(
            "object-cover object-center transition-transform duration-600 ease-premium",
            zoom && "scale-[1.65]",
          )}
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={t.product.previousImage}
              className="absolute start-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/90 text-ink-700 shadow-subtle transition-all duration-250 hover:bg-ivory hover:text-gold-600 lg:h-10 lg:w-10 lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover:opacity-100"
            >
              <ChevronLeft className="flip-rtl h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={t.product.nextImage}
              className="absolute end-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/90 text-ink-700 shadow-subtle transition-all duration-250 hover:bg-ivory hover:text-gold-600 lg:h-10 lg:w-10 lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover:opacity-100"
            >
              <ChevronRight className="flip-rtl h-4 w-4" aria-hidden />
            </button>
          </>
        )}

        <p className="pointer-events-none absolute bottom-3 end-3 hidden rounded-xs bg-ink-900/80 px-3 py-1.5 font-label text-[0.8rem] font-semibold uppercase tracking-wider2 text-ivory lg:block">
          {t.product.zoomHint}
        </p>
      </div>

      {total > 1 && (
        <div
          className="no-scrollbar flex gap-3 overflow-x-auto"
          role="tablist"
          aria-label={alt}
        >
          {images.map((image, position) => (
            <button
              key={image}
              type="button"
              role="tab"
              aria-selected={position === index}
              aria-label={f(t.product.imageOf, {
                index: position + 1,
                total,
              })}
              onClick={() => onIndexChange(position)}
              className={cn(
                "relative h-24 w-[4.5rem] shrink-0 overflow-hidden rounded-xs bg-ink-50 transition-all duration-250 sm:w-20",
                position === index
                  ? "ring-1 ring-gold-500 ring-offset-2 ring-offset-ivory"
                  : "opacity-70 hover:opacity-100",
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="72px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
