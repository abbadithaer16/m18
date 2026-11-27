"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { container } from "@/components/ui";
import { web } from "@/lib/images";
import type { GalleryItem } from "@/site.config";

/** Desktop: two landscape frames stacked beside the tall photo. Phones: one column. */
const LAYOUT = [
  { figure: "lg:col-span-7", frame: "aspect-[4/3]" },
  { figure: "lg:col-span-5 lg:row-span-2", frame: "aspect-[4/5] lg:aspect-auto lg:flex-1" },
  { figure: "lg:col-span-7", frame: "aspect-[4/3]" },
];

export function Gallery({ items }: { items: GalleryItem[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // Chrome's native lazy-loading starts ~1250 px early, which on a phone
  // means during the first load. Mount the photos only when the grid is close.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = gridRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };
  const close = useCallback(() => dialogRef.current?.close(), []);
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      document.documentElement.style.overflow = "";
      setIndex(null);
    };
    // RTL: the next photo sits to the left.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") step(1);
      if (e.key === "ArrowRight") step(-1);
    };
    dialog.addEventListener("close", onClose);
    dialog.addEventListener("keydown", onKey);
    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("keydown", onKey);
    };
  }, [step]);

  const current = index === null ? null : items[index];

  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-stone/30">
      <div className={`${container} py-16 lg:py-24`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="work-title" className="text-3xl font-bold sm:text-4xl">
            أعمالنا
          </h2>
          <p className="text-sm text-stone-ink">اضغط على الصورة لتكبيرها.</p>
        </div>

        <div ref={gridRef} className="mt-8 grid gap-x-5 gap-y-8 lg:grid-cols-12 lg:gap-y-6">
          {items.map((item, i) => (
            <figure key={item.src} className={`flex flex-col ${LAYOUT[i % LAYOUT.length].figure}`}>
              <button
                type="button"
                onClick={() => open(i)}
                className={`group relative block w-full overflow-hidden rounded-md bg-stone/15 ${LAYOUT[i % LAYOUT.length].frame}`}
                aria-label={`كبّر الصورة: ${item.title}`}
              >
                {near && (
                  <Image
                    {...web(item.src, item.width, item.height)}
                    alt={item.alt}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                )}
                <span className="absolute bottom-3 end-3 grid size-9 place-items-center rounded-full bg-white/90 text-graphite" aria-hidden="true">
                  <Expand className="size-4" />
                </span>
              </button>
              <figcaption className="mt-3">
                <span className="block font-display text-lg font-bold">{item.title}</span>
                <span className="block text-sm text-stone-ink">{item.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox on-dark"
        aria-label={current ? current.title : "معرض الصور"}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          // RTL: swiping right brings the next photo in from the left.
          if (Math.abs(dx) > 50) step(dx > 0 ? 1 : -1);
        }}
      >
        {current && index !== null && (
          <div
            className="flex h-full w-full flex-col"
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
              <p className="text-sm tabular-nums text-stone" aria-live="polite" dir="ltr">
                {index + 1} / {items.length}
              </p>
              <button
                type="button"
                onClick={close}
                autoFocus
                className="grid size-11 place-items-center rounded-full text-worktop hover:bg-white/10"
                aria-label="إغلاق"
              >
                <X className="size-6" aria-hidden="true" />
              </button>
            </div>
            <div
              className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16"
              onClick={(e) => {
                if (e.target === e.currentTarget) close();
              }}
            >
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                className="max-h-full w-auto max-w-full object-contain"
              />
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="absolute start-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-worktop hover:bg-black/70 sm:start-4"
                    aria-label="الصورة السابقة"
                  >
                    <ChevronRight className="size-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="absolute end-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-worktop hover:bg-black/70 sm:end-4"
                    aria-label="الصورة التالية"
                  >
                    <ChevronLeft className="size-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            <div className="px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-center">
              <p className="font-display text-lg font-bold text-worktop">{current.title}</p>
              <p className="mt-1 text-sm text-stone">{current.caption}</p>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
