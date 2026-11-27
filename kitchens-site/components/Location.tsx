import { Clock, MapPin, Phone } from "lucide-react";

import { WhatsAppGlyph } from "@/components/kitchen-configurator/icons";
import { btn, container } from "@/components/ui";
import { telLink, waLink } from "@/lib/whatsapp";
import { siteConfig } from "@/site.config";

export function Location() {
  const c = siteConfig;
  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-stone/30">
      <div className={`${container} grid gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24`}>
        <div>
          <h2 id="contact-title" className="text-3xl font-bold sm:text-4xl">
            زورونا
          </h2>
          <dl className="mt-8 space-y-6">
            <div className="flex gap-4">
              <dt className="mt-1 shrink-0">
                <MapPin className="size-5 text-brand" aria-hidden="true" />
                <span className="sr-only">العنوان</span>
              </dt>
              <dd className="font-display text-xl font-bold leading-relaxed sm:text-2xl">{c.address.text}</dd>
            </div>
            {c.hours.length > 0 && (
            <div className="flex gap-4">
              <dt className="mt-1 shrink-0">
                <Clock className="size-5 text-brand" aria-hidden="true" />
                <span className="sr-only">ساعات الدوام</span>
              </dt>
              <dd>
                <ul className="space-y-1">
                  {c.hours.map((h) => (
                    <li key={h.days} className="flex flex-wrap gap-x-3">
                      <span className="font-bold">{h.days}</span>
                      <span className="text-stone-ink">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            )}
            <div className="flex gap-4">
              <dt className="mt-1 shrink-0">
                <Phone className="size-5 text-brand" aria-hidden="true" />
                <span className="sr-only">الهاتف</span>
              </dt>
              <dd>
                <a href={telLink} className="text-lg font-bold underline-offset-4 hover:underline" dir="ltr">
                  {c.phone.display}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-end gap-3 lg:pb-1">
          <a href={c.mapsUrl} target="_blank" rel="noopener noreferrer" className={btn.primary}>
            <MapPin className="size-5" aria-hidden="true" />
            افتح على الخريطة
          </a>
          <div className="grid grid-cols-2 gap-3">
            <a href={telLink} className={btn.secondary}>
              <Phone className="size-5" aria-hidden="true" />
              اتصل
            </a>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className={btn.secondary}>
              <WhatsAppGlyph className="size-5" />
              واتساب
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
