/**
 * All business content for the site lives in this file.
 *
 * Rules for editing:
 * - Anything marked TO_CONFIRM has not been confirmed by the owner yet.
 * - Never add prices, warranty years, project counts or awards that the
 *   owner has not confirmed.
 * - If a list is empty (gallery, process, services, reviews, socials), its
 *   section is hidden automatically.
 */
import type { KitchenConfiguratorConfig } from "@/components/kitchen-configurator/types";

const mapsUrl = "https://www.google.com/maps/place/?q=place_id:ChIJ58uqZ0JfGxURDnhPsdzWLgI";

/** Prefix of every WhatsApp message sent from the site, so the owner can count site leads. */
const leadPrefix = "حجز من الموقع ✅";

export type ServiceIcon = "made-to-order" | "design-3d" | "built-in" | "measure";

export interface GalleryItem {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  caption: string;
}

export const siteConfig = {
  name: "المبدعون للمطابخ",
  tagline: "عالم المطابخ",
  alternateName: "The Creative Kitchens World",
  siteUrl: "https://creative-kitchens-jo.netlify.app",
  locale: "ar_JO",
  description:
    "مطابخ حسب الطلب في عمّان: تصميم 3D قبل التنفيذ، تصنيع وتركيب، وتوريد وتركيب أجهزة Built-in. صمّم مطبخك بنفسك وابعت التصميم على واتساب.",
  /** Demo for the owner: keep search engines out until launch. */
  noindex: true,

  phone: {
    display: "0796689783",
    e164: "+962796689783",
  },
  whatsapp: {
    number: "962796689783",
    leadPrefix,
    messages: {
      general: "مرحبا، بدي أستفسر عن مطبخ.",
      visit: "مرحبا، بدي أحجز زيارة بخصوص مطبخ.",
    },
  },

  address: {
    text: "رأس العين، مقابل كازية توتال، عمّان",
    street: "رأس العين، مقابل كازية توتال",
    locality: "عمّان",
    country: "JO",
  },
  geo: { lat: 31.933098, lng: 35.9226254 },
  mapsUrl,

  /** Shown as text with a link only. Never output as aggregateRating in JSON-LD. */
  rating: {
    // TO_CONFIRM: figures supplied in Nov 2026; check them against Google before launch and update when they change.
    text: "4.9 على Google (432 مراجعة)",
    url: mapsUrl,
  },

  hours: [
    {
      days: "السبت–الخميس",
      time: "9:00 ص – 9:30 م",
      dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "09:00",
      closes: "21:30",
    },
    {
      days: "الجمعة",
      time: "9:00 ص – 8:00 م",
      dayOfWeek: ["Friday"],
      opens: "09:00",
      closes: "20:00",
    },
  ],

  nav: [
    { label: "التصميم 3D", href: "/design/" },
    { label: "أعمالنا", href: "/#work" },
    { label: "الخدمات", href: "/#services" },
    { label: "تواصل", href: "/#contact" },
  ],

  hero: {
    title: "مطبخك بتشوفه قبل ما ينصنع",
    lead: "صمّم مطبخك بنفسك ثلاثي الأبعاد، اختار الشكل والألوان والرخام، وابعت التصميم إلنا على واتساب.",
    primaryCta: "صمّم مطبخك",
    secondaryCta: "احجز زيارة",
    previewHint: "اسحب للتدوير",
    previewLink: "افتح المصمّم الكامل",
    posterCaption: "من أعمالنا: مطبخ رخام أبيض",
  },

  gallery: [
    {
      src: "/images/gallery/kitchen-white-marble.jpg",
      width: 1420,
      height: 1108,
      alt: "مطبخ بخزائن بيضاء سادة ومسكات سوداء، مع سطح وجدار من الرخام الأبيض بعروق رمادية",
      title: "رخام أبيض",
      // TO_CONFIRM: materials described from the photo.
      caption: "خزائن سادة بلون أبيض دافئ، رخام أبيض على السطح والجدار، ومسكات سوداء.",
    },
    {
      src: "/images/gallery/kitchen-olive-oak.jpg",
      width: 802,
      height: 1600,
      alt: "مطبخ بخزائن زيتية سادة مع شرائح خشب البلوط فوق الغاز، وجزيرة بسطح أسود ولوح من خشب البلوط",
      title: "زيتي وخشب بلوط",
      // TO_CONFIRM: materials described from the photo.
      caption: "خزائن زيتي مطفي، شرائح خشب بلوط فوق الغاز، وجزيرة بسطح أسود وخشب.",
    },
    {
      src: "/images/gallery/kitchen-sage-shaker.jpg",
      width: 1105,
      height: 1102,
      alt: "مطبخ شيكر باللون الأخضر المريمي مع مسكات ذهبية وسطح رخام أبيض وخزائن زجاجية مضاءة",
      title: "شيكر أخضر مريمي",
      // TO_CONFIRM: materials described from the photo; confirm this kitchen is in the showroom.
      caption: "أبواب شيكر بلون أخضر مريمي، مسكات ذهبية، وسطح رخام أبيض.",
    },
  ] satisfies GalleryItem[],

  // TO_CONFIRM: the order of the steps and the one-line descriptions.
  process: [
    { title: "زيارة قياس", text: "بنزور الموقع وبناخذ القياسات." },
    { title: "تصميم 3D", text: "بنصمّم المطبخ ثلاثي الأبعاد وبتشوفه قبل التنفيذ." },
    { title: "اعتماد التصميم والسعر", text: "بنراجع التفاصيل سوا، وبتعتمد التصميم والسعر." },
    { title: "التصنيع", text: "بنصنّع المطبخ حسب التصميم المعتمد." },
    { title: "التركيب", text: "بنركّب المطبخ بالموقع." },
  ],

  services: [
    { title: "مطابخ حسب الطلب", text: "تصميم وتصنيع وتركيب.", icon: "made-to-order" as ServiceIcon },
    {
      title: "تصميم 3D قبل التنفيذ",
      // TO_CONFIRM: description wording.
      text: "بتشوف مطبخك بأبعاده وألوانه قبل ما نبلّش التصنيع.",
      icon: "design-3d" as ServiceIcon,
    },
    {
      title: "أجهزة Built-in",
      text: "توريد وتركيب الأجهزة المدمجة مع المطبخ.",
      icon: "built-in" as ServiceIcon,
    },
    {
      // TO_CONFIRM: service offered? any conditions (area, fee)? Description wording.
      title: "زيارة قياس للموقع",
      text: "بنزورك وبناخذ قياسات المطبخ بدقة قبل التصميم.",
      icon: "measure" as ServiceIcon,
    },
  ],

  reviewLabel: "مراجعة على Google",
  /** Original Google review text, unedited. No names, no per-review stars. */
  reviews: [
    "Very good variety and quality products. Customer service was friendly and very helpful.",
    "Very professional team and high quality service",
    "Professional. Accurate timing. Excellent after buy service",
    "High quality, fast service",
  ],

  // TO_CONFIRM: Instagram / Facebook / TikTok links. Empty list = nothing shown.
  socials: [] as { label: string; href: string }[],

  configurator: {
    layouts: [
      { id: "I", label: "خط واحد", hint: "جدار واحد" },
      { id: "L", label: "زاوية L", hint: "جدارين" },
      { id: "U", label: "حرف U", hint: "ثلاث جدران" },
    ],
    wallLength: { min: 200, max: 500, step: 10 },
    doorStyles: [
      { id: "flat", label: "سادة" },
      { id: "shaker", label: "شيكر" },
    ],
    // TO_CONFIRM: the finishes, worktops and handle colours the workshop actually offers.
    finishes: [
      { id: "white", label: "أبيض", kind: "solid", color: "#ECEAE4" },
      { id: "graphite", label: "جرافيت", kind: "solid", color: "#34373A" },
      { id: "sage", label: "أخضر مريمي", kind: "solid", color: "#7C8A79" },
      { id: "navy", label: "كحلي", kind: "solid", color: "#27354B" },
      { id: "beige", label: "بيج", kind: "solid", color: "#D9CBB3" },
      { id: "oak", label: "خشب بلوط", kind: "wood", wood: "oak", color: "#C39A6B" },
      { id: "walnut", label: "خشب جوز", kind: "wood", wood: "walnut", color: "#6A4A34" },
    ],
    worktops: [
      { id: "marble-white", label: "رخام أبيض", kind: "marble", color: "#EFEEEA" },
      { id: "granite-black", label: "جرانيت أسود", kind: "granite", color: "#1F2022" },
      { id: "concrete", label: "كونكريت", kind: "concrete", color: "#9C9A95" },
      { id: "wood", label: "خشب", kind: "wood", color: "#B88A5A" },
    ],
    handleTypes: [
      { id: "bar", label: "بار" },
      { id: "knob", label: "زر" },
      { id: "gola", label: "جولا (مخفي)" },
    ],
    handleColors: [
      { id: "gold", label: "ذهبي", color: "#C9A55C" },
      { id: "black", label: "أسود", color: "#1D1F21" },
      { id: "steel", label: "ستيل", color: "#A7ABB0" },
    ],
    presets: [
      {
        // Matches kitchen-sage-shaker.jpg. TO_CONFIRM: that kitchen is the showroom one.
        id: "showroom",
        label: "مثل المعرض",
        state: { door: "shaker", finish: "sage", handle: "bar", handleColor: "gold", worktop: "marble-white" },
      },
    ],
    defaultState: {
      layout: "L",
      walls: [360, 280, 280],
      island: false,
      door: "flat",
      finish: "white",
      worktop: "marble-white",
      handle: "bar",
      handleColor: "black",
    },
    previewState: {
      layout: "L",
      walls: [340, 260, 260],
      island: false,
      door: "flat",
      finish: "white",
      worktop: "marble-white",
      handle: "bar",
      handleColor: "black",
    },
  } satisfies KitchenConfiguratorConfig,
};

export type SiteConfig = typeof siteConfig;
