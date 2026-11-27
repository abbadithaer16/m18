"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { InstallButton } from "@/components/InstallButton";
import { WhatsAppGlyph } from "@/components/kitchen-configurator/icons";
import { btn, container } from "@/components/ui";
import { web } from "@/lib/images";
import { waLink } from "@/lib/whatsapp";
import { siteConfig } from "@/site.config";

const logo = web("/images/logo.png", 965, 243);

export function Header({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`${compact ? "relative" : "sticky top-0"} z-40 border-b border-stone/25 bg-worktop/95`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-graphite focus:px-4 focus:py-2 focus:text-worktop"
      >
        تخطَّ إلى المحتوى
      </a>
      <div className={`${container} flex ${compact ? "h-14 lg:h-16" : "h-16"} items-center justify-between gap-4`}>
        <Link href="/" className="shrink-0" aria-label={`${siteConfig.name} — الرئيسية`} onClick={() => setOpen(false)}>
          <Image src={logo.src} alt={siteConfig.name} width={logo.width} height={logo.height} className={`${compact ? "h-8" : "h-9"} w-auto sm:h-10`} loading="eager" />
        </Link>

        <nav aria-label="القائمة الرئيسية" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-md px-3 py-2 text-[15px] font-bold text-graphite transition-colors hover:text-brand"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn.primary} min-h-11 px-3 text-sm sm:px-4`}
            aria-label="تواصل على واتساب"
          >
            <WhatsAppGlyph className="size-5" />
            <span className="hidden sm:inline">واتساب</span>
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-md text-graphite lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "سكّر القائمة" : "افتح القائمة"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" hidden={!open} className="border-t border-stone/25 bg-worktop lg:hidden">
        <nav aria-label="القائمة" className={`${container} py-2`}>
          <ul>
            {siteConfig.nav.map((item) => (
              <li key={item.href} className="border-b border-stone/20 last:border-0">
                <Link
                  href={item.href}
                  className="flex min-h-13 items-center text-lg font-bold text-graphite"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <InstallButton className="mt-2 mb-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-graphite/20 px-4 text-sm font-bold text-graphite" />
        </nav>
      </div>
    </header>
  );
}
