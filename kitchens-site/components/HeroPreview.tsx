"use client";

import { ArrowLeft, Move3d } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { KitchenPreview } from "@/components/kitchen-configurator/KitchenPreview";
import { web } from "@/lib/images";
import { siteConfig } from "@/site.config";

export function HeroPreview() {
  const photo = siteConfig.gallery[0];
  const poster = web(photo.src, photo.width, photo.height);
  const { hero } = siteConfig;
  return (
    <KitchenPreview
      config={siteConfig.configurator}
      className="aspect-[4/3] w-full rounded-lg bg-[#ebe9e4]"
      poster={
        <Image
          src={poster.src}
          alt={photo.alt}
          width={poster.width}
          height={poster.height}
          preload
          fetchPriority="high"
          loading="eager"
          className="h-full w-full object-cover"
        />
      }
      posterLabel={
        <p className="absolute bottom-3 start-3 rounded-sm bg-graphite/85 px-2.5 py-1 text-xs text-worktop">{hero.posterCaption}</p>
      }
      liveLabel={
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-sm bg-white/90 px-2.5 py-1 text-xs text-graphite">
            <Move3d className="size-3.5" aria-hidden="true" />
            {hero.previewHint}
          </span>
          <Link
            href="/design/"
            className="pointer-events-auto inline-flex min-h-9 items-center gap-1.5 rounded-sm bg-graphite px-3 text-xs font-bold text-worktop hover:bg-black"
          >
            {hero.previewLink}
            <ArrowLeft className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      }
    />
  );
}
