import { WhatsAppGlyph } from "@/components/kitchen-configurator/icons";
import { waLink } from "@/lib/whatsapp";

/** Floating WhatsApp button on phones and tablets. */
export function StickyWhatsApp() {
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="احجز على واتساب"
      className="fixed end-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 inline-flex h-14 items-center gap-2 rounded-full bg-brand ps-4 pe-5 font-bold text-white shadow-[0_6px_20px_rgb(29_31_33/0.28)] transition-colors hover:bg-brand-dark lg:hidden"
    >
      <WhatsAppGlyph className="size-6" />
      <span className="text-sm">احجز</span>
    </a>
  );
}
