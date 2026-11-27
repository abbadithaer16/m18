import { Box, Star } from "lucide-react";
import Link from "next/link";

import { HeroPreview } from "@/components/HeroPreview";
import { WhatsAppGlyph } from "@/components/kitchen-configurator/icons";
import { btn, container } from "@/components/ui";
import { waLink } from "@/lib/whatsapp";
import { siteConfig } from "@/site.config";

export function Hero() {
  const { hero } = siteConfig;
  return (
    <section aria-labelledby="hero-title" className={`${container} pt-8 pb-16 sm:pt-12 lg:pt-16 lg:pb-24`}>
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div>
          <p className="flex items-center gap-3 text-sm font-bold text-stone-ink">
            <span className="h-0.5 w-8 bg-brand" aria-hidden="true" />
            {siteConfig.tagline} · {siteConfig.address.locality}
          </p>
          <h1 id="hero-title" className="mt-4 text-[2.1rem] font-bold leading-[1.3] text-graphite sm:text-5xl sm:leading-[1.25] lg:text-[3.5rem]">
            {hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-ink">{hero.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/design/" className={`${btn.primary} grow sm:grow-0`}>
              <Box className="size-5" aria-hidden="true" />
              {hero.primaryCta}
            </Link>
            <a href={waLink(siteConfig.whatsapp.messages.visit)} target="_blank" rel="noopener noreferrer" className={`${btn.secondary} grow sm:grow-0`}>
              <WhatsAppGlyph className="size-5" />
              {hero.secondaryCta}
            </a>
          </div>
          <a
            href={siteConfig.rating.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 text-sm text-stone-ink underline-offset-4 hover:text-graphite hover:underline"
          >
            <Star className="size-4 fill-brand text-brand" aria-hidden="true" />
            {siteConfig.rating.text}
          </a>
        </div>
        <HeroPreview />
      </div>
    </section>
  );
}
