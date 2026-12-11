"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductImage } from "@/data/types";

export function Gallery({ images, name, contain = false }: { images: ProductImage[]; name: string; contain?: boolean }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const current = images[active] ?? images[0];

  return (
    <div className="lg:sticky lg:top-24">
      <button
        type="button"
        className="relative block aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-sand-100"
        onClick={() => setZoomed(true)}
        aria-label={`Zoom ${name} image`}
      >
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className={`animate-fade-in ${contain ? "bg-white object-contain" : "object-cover"}`}
        />
      </button>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-3" aria-label={`${name} images`}>
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={`relative block h-24 w-20 overflow-hidden bg-sand-100 ring-offset-2 ring-offset-sand-50 transition ${i === active ? "ring-1 ring-ink-900" : "opacity-70 hover:opacity-100"}`}
              >
                <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {current.credit && (
        <p className="mt-3 text-[0.7rem] text-stone-400">
          Photo:{" "}
          <a href={current.credit.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {current.credit.name}
          </a>{" "}
          on {current.credit.source}
        </p>
      )}

      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} zoomed image`}
          className="fixed inset-0 z-[80] flex animate-fade-in items-center justify-center bg-charcoal-900/92 p-4"
          onClick={() => setZoomed(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setZoomed(false);
          }}
        >
          <button type="button" className="absolute right-4 top-4 btn btn-light min-h-10 px-4 text-xs" onClick={() => setZoomed(false)}>
            Close
          </button>
          <div className="relative h-[min(90vh,900px)] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
