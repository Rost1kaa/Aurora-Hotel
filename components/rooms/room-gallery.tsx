"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useMemo, useState } from "react";
import { getMessages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/shared";

type RoomGalleryProps = {
  locale: Locale;
  images: string[];
  title: string;
};

export function RoomGallery({ locale, images, title }: RoomGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const copy = useMemo(() => getMessages(locale).roomGallery, [locale]);
  const activeImage = images[activeIndex];

  function move(step: number) {
    const next = (activeIndex + step + images.length) % images.length;
    setActiveIndex(next);
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        className="relative block h-[420px] w-full overflow-hidden rounded-2xl border border-border-gray"
      >
        <Image
          src={activeImage}
          alt={`${title} image ${activeIndex + 1}`}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 65vw"
          priority
        />
      </button>
      <div className="grid grid-cols-4 gap-3">
        {images.map((image, index) => (
          <button
            type="button"
            key={image}
            onClick={() => setActiveIndex(index)}
            className={`relative h-24 overflow-hidden rounded-xl border ${
              index === activeIndex ? "border-primary-red" : "border-border-gray"
            }`}
          >
            <Image src={image} alt={`${title} thumbnail ${index + 1}`} fill className="object-cover" sizes="120px" />
          </button>
        ))}
      </div>

      {lightboxOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-6 top-6 rounded-full border border-white/20 p-2 text-white"
            aria-label={copy.close}
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => move(-1)}
            className="absolute left-4 rounded-full border border-white/20 p-2 text-white md:left-8"
            aria-label={copy.previous}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="relative h-[70vh] w-full max-w-5xl overflow-hidden rounded-2xl">
            <Image src={activeImage} alt={`${title} enlarged ${activeIndex + 1}`} fill className="object-contain" sizes="100vw" />
          </div>

          <button
            type="button"
            onClick={() => move(1)}
            className="absolute right-4 rounded-full border border-white/20 p-2 text-white md:right-8"
            aria-label={copy.next}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
