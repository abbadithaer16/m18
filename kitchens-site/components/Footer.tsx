import Image from "next/image";
import Link from "next/link";

import { InstallButton } from "@/components/InstallButton";
import { container } from "@/components/ui";
import { web } from "@/lib/images";
import { telLink, waLink } from "@/lib/whatsapp";
import { siteConfig } from "@/site.config";

export function Footer() {
  const c = siteConfig;
  return (
    <footer className="on-dark bg-graphite pb-24 text-worktop lg:pb-0">
      <div className={`${container} grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]`}>
        <div>
          <Image {...web("/images/logo-light.png", 965, 243)} alt={c.name} className="h-11 w-auto" />
          <p className="mt-4 text-sm text-stone">{c.alternateName}</p>
          <InstallButton className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md border border-worktop/30 px-4 text-sm font-bold text-worktop hover:border-worktop" />
        </div>

        <div>
          <h2 className="font-display text-base font-bold">تواصل</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href={telLink} className="underline-offset-4 hover:underline" dir="ltr">
                {c.phone.display}
              </a>
            </li>
            <li>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                واتساب
              </a>
            </li>
            <li>
              <a href={c.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                {c.address.text}
              </a>
            </li>
            {c.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {c.hours.length > 0 && (
        <div>
          <h2 className="font-display text-base font-bold">ساعات الدوام</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {c.hours.map((h) => (
              <li key={h.days}>
                <span className="block">{h.days}</span>
                <span className="block text-stone">{h.time}</span>
              </li>
            ))}
          </ul>
        </div>
        )}
      </div>
      <div className="border-t border-white/10">
        <div className={`${container} flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-stone`}>
          <p>
            © {new Date().getFullYear()} {c.name}
          </p>
          <nav aria-label="روابط الموقع">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {c.nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="hover:text-worktop">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
