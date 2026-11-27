import { Microwave, PencilRuler, Rotate3d, Ruler } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { container } from "@/components/ui";
import type { ServiceIcon } from "@/site.config";

const ICONS: Record<ServiceIcon, LucideIcon> = {
  "made-to-order": PencilRuler,
  "design-3d": Rotate3d,
  "built-in": Microwave,
  measure: Ruler,
};

export function Services({ services }: { services: { title: string; text: string; icon: ServiceIcon }[] }) {
  return (
    <section id="services" aria-labelledby="services-title" className="border-t border-stone/30">
      <div className={`${container} grid gap-10 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-24`}>
        <div>
          <h2 id="services-title" className="text-3xl font-bold sm:text-4xl">
            الخدمات
          </h2>
          <p className="mt-4 max-w-sm text-stone-ink">من التصميم للتركيب، مع الأجهزة المدمجة.</p>
        </div>
        <ul className="border-t border-stone/30">
          {services.map((s) => {
            const Icon = ICONS[s.icon];
            return (
              <li key={s.title} className="flex gap-5 border-b border-stone/30 py-6">
                <span className="grid size-12 shrink-0 place-items-center rounded-md border border-oak/60 text-graphite" aria-hidden="true">
                  <Icon className="size-6" strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="text-xl font-bold">{s.title}</h3>
                  <p className="mt-1 text-stone-ink">{s.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
