import { siteConfig } from "@/site.config";

/** wa.me link whose message starts with the lead prefix, so the owner can count site leads. */
export function waLink(message: string = siteConfig.whatsapp.messages.general) {
  const text = `${siteConfig.whatsapp.leadPrefix}\n${message}`;
  return `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

export const telLink = `tel:${siteConfig.phone.e164}`;
