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
    // TO_CONFIRM: the colours, worktops, handles and appliances the workshop actually offers.
    colorGroups: [
      {
        id: "whites",
        label: "أبيض وكريمي",
        colors: [
          { id: "snow-white", label: "أبيض ثلجي", kind: "paint", color: "#F7F7F5" },
          { id: "off-white", label: "أوف وايت", kind: "paint", color: "#EFEDE6" },
          { id: "ivory", label: "عاجي", kind: "paint", color: "#ECE4D3" },
          { id: "cream", label: "كريمي", kind: "paint", color: "#E6DCC8" },
        ],
      },
      {
        id: "greys",
        label: "رمادي",
        colors: [
          { id: "light-grey", label: "رمادي فاتح", kind: "paint", color: "#D4D5D3" },
          { id: "stone", label: "حجري", kind: "paint", color: "#A9A59C" },
          { id: "lead-grey", label: "رصاصي", kind: "paint", color: "#6E7173" },
          { id: "anthracite", label: "أنثراسايت", kind: "paint", color: "#3A3D40" },
        ],
      },
      {
        id: "greens",
        label: "أخضر",
        colors: [
          { id: "sage", label: "سيج", kind: "paint", color: "#9CAF94" },
          { id: "olive", label: "زيتي", kind: "paint", color: "#6B7048" },
          { id: "dark-green", label: "أخضر غامق", kind: "paint", color: "#2F4A3A" },
        ],
      },
      {
        id: "blues",
        label: "أزرق",
        colors: [
          { id: "navy", label: "أزرق غامق", kind: "paint", color: "#1F2A44" },
          { id: "petrol", label: "بترولي", kind: "paint", color: "#2E5E64" },
          { id: "grey-blue", label: "أزرق رمادي", kind: "paint", color: "#7D93A6" },
        ],
      },
      {
        id: "earth",
        label: "بيج وترابي",
        colors: [
          { id: "beige", label: "بيج", kind: "paint", color: "#D8C7AE" },
          { id: "taupe", label: "توب", kind: "paint", color: "#8E7F72" },
          { id: "terracotta", label: "تيراكوتا", kind: "paint", color: "#B5654A" },
        ],
      },
      {
        id: "black",
        label: "أسود",
        colors: [{ id: "matte-black", label: "أسود مطفي", kind: "paint", color: "#1C1C1C" }],
      },
      {
        id: "wood",
        label: "خشب",
        colors: [
          {
            id: "oak-natural",
            label: "سنديان طبيعي",
            kind: "wood",
            color: "#C49A6C",
            wood: { base: "#C49A6C", dark: "#8E6640", light: "#DDB98C", grainScale: 70, seed: 11 },
          },
          {
            id: "oak-light",
            label: "سنديان فاتح",
            kind: "wood",
            color: "#DCC4A0",
            wood: { base: "#DCC4A0", dark: "#B0936B", light: "#EDDDC2", grainScale: 75, seed: 13 },
          },
          {
            id: "walnut",
            label: "جوز",
            kind: "wood",
            color: "#6B4A34",
            wood: { base: "#6B4A34", dark: "#3A2617", light: "#8E674A", grainScale: 60, seed: 29 },
          },
          {
            id: "grey-wood",
            label: "خشب رمادي",
            kind: "wood",
            color: "#9C958B",
            wood: { base: "#9C958B", dark: "#6D675F", light: "#B8B2A8", grainScale: 85, seed: 41 },
          },
          {
            id: "teak",
            label: "تيك",
            kind: "wood",
            color: "#A0683A",
            wood: { base: "#A0683A", dark: "#6A4020", light: "#C08452", grainScale: 50, seed: 53 },
          },
        ],
      },
    ],
    paintFinishes: [
      { id: "matte", label: "مطفي" },
      { id: "gloss", label: "لامع" },
    ],
    worktops: [
      { id: "calacatta", label: "رخام أبيض (كالاكاتا)", kind: "marble", color: "#F4F2EE", accents: ["#8F8A83", "#B9A47F"], seed: 7, roughness: 0.16 },
      { id: "grey-marble", label: "رخام رمادي", kind: "marble", color: "#8E9091", accents: ["#ECEBE8", "#5F6162"], seed: 19, roughness: 0.18 },
      { id: "black-granite", label: "جرانيت أسود", kind: "granite", color: "#1D1E20", accents: ["#3A3B3E", "#56575B", "#2A2B2E", "#C9C9CC"], seed: 3, roughness: 0.2 },
      { id: "beige-granite", label: "جرانيت بيج", kind: "granite", color: "#CDBFA6", accents: ["#8C7B63", "#E8DDC9", "#6B5B47", "#A99678"], seed: 5, roughness: 0.22 },
      { id: "white-quartz", label: "كوارتز أبيض", kind: "quartz", color: "#F1F0EC", accents: ["#D6D3CD", "#BDB9B2", "#FFFFFF"], seed: 23, roughness: 0.14 },
      { id: "concrete", label: "كونكريت", kind: "concrete", color: "#9D9B96", seed: 31, roughness: 0.5 },
      {
        id: "wood",
        label: "خشب",
        kind: "wood",
        color: "#B88A5A",
        wood: { base: "#B88A5A", dark: "#7E5A36", light: "#D2A979", grainScale: 70, seed: 17 },
        roughness: 0.42,
      },
      { id: "terrazzo", label: "تيرازو", kind: "terrazzo", color: "#EDE9E2", accents: ["#B5654A", "#6E7173", "#D8C7AE", "#2F4A3A", "#C9A55C"], seed: 37, roughness: 0.22 },
    ],
    backsplashes: [
      { id: "same", label: "نفس السطح", kind: "same" },
      { id: "subway", label: "بلاط أبيض مستطيل", kind: "subway" },
      { id: "glass", label: "زجاج بلون الخزاين", kind: "glass" },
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
      { id: "copper", label: "نحاسي", color: "#B76E79" },
      { id: "bronze", label: "برونزي", color: "#8C6A43" },
    ],
    fridges: [
      { id: "steel", label: "ستيل بابين" },
      { id: "integrated", label: "مدمجة" },
      { id: "none", label: "بدون" },
    ],
    fridgePositions: [
      { id: "start", label: "بداية الجدار" },
      { id: "end", label: "نهاية الجدار" },
    ],
    leds: [
      { id: "warm", label: "دافي (3000K)", color: "#FFB46B" },
      { id: "white", label: "أبيض (4000K)", color: "#FFD1A3" },
      { id: "none", label: "بدون", color: null },
    ],
    pendants: [
      { id: "black", label: "أسود", color: "#1D1F21", metal: false },
      { id: "brass", label: "نحاس أصفر", color: "#B5913F", metal: true },
      { id: "none", label: "بدون", color: null, metal: false },
    ],
    pendantShapes: [
      { id: "dome", label: "قبة" },
      { id: "cylinder", label: "أسطوانة" },
    ],
    seatings: [
      { id: "wood", label: "خشب" },
      { id: "metal", label: "أسود معدني" },
      { id: "none", label: "بدون" },
    ],
    tableShapes: [
      { id: "rect", label: "مستطيلة" },
      { id: "round", label: "مدوّرة" },
    ],
    wallPaints: [
      { id: "white", label: "أبيض", color: "#EEEBE5" },
      { id: "beige", label: "بيج", color: "#E4D8C4" },
      { id: "light-grey", label: "رمادي فاتح", color: "#D8D8D5" },
      { id: "light-green", label: "أخضر فاتح", color: "#D2DCCA" },
    ],
    floors: [
      { id: "porcelain-light", label: "بورسلان فاتح", kind: "porcelain", color: "#E3DED5", line: "#C9C2B6" },
      { id: "porcelain-grey", label: "بورسلان رمادي", kind: "porcelain", color: "#A8A8A5", line: "#8C8C89" },
      { id: "parquet", label: "باركيه خشب", kind: "parquet", color: "#B08458", line: "#6E4E30" },
    ],
    presets: [
      {
        // Same look as the default design (kitchen-sage-shaker.jpg). TO_CONFIRM: that kitchen is the showroom one.
        id: "showroom",
        label: "مثل المعرض",
        state: {
          island: true,
          door: "shaker",
          colors: { upper: "sage", lower: "sage", island: "sage" },
          paint: "matte",
          worktop: "calacatta",
          backsplash: "same",
          handle: "bar",
          handleColor: "gold",
          fridge: "steel",
          fridgePosition: "end",
          led: "warm",
          pendant: "black",
          pendantShape: "dome",
          spots: true,
          night: false,
          seating: "wood",
          table: "rect",
          plants: true,
          props: true,
          wallPaint: "white",
          floor: "porcelain-light",
        },
      },
      {
        id: "night-luxe",
        label: "ليلي فخم",
        state: {
          island: true,
          door: "flat",
          colors: { upper: "walnut", lower: "walnut", island: "walnut" },
          paint: "matte",
          worktop: "black-granite",
          backsplash: "same",
          handle: "gola",
          handleColor: "black",
          fridge: "integrated",
          fridgePosition: "end",
          led: "warm",
          pendant: "brass",
          pendantShape: "cylinder",
          spots: true,
          night: true,
          seating: "metal",
          table: "round",
          plants: true,
          props: true,
          wallPaint: "beige",
          floor: "porcelain-grey",
        },
      },
    ],
    defaultState: {
      layout: "L",
      walls: [380, 300, 300],
      island: true,
      door: "shaker",
      colors: { upper: "sage", lower: "sage", island: "sage" },
      paint: "matte",
      worktop: "calacatta",
      backsplash: "same",
      handle: "bar",
      handleColor: "gold",
      fridge: "steel",
      fridgePosition: "end",
      led: "warm",
      pendant: "black",
      pendantShape: "dome",
      spots: true,
      night: false,
      seating: "wood",
      table: "rect",
      plants: true,
      props: true,
      wallPaint: "white",
      floor: "porcelain-light",
    },
    previewState: {
      layout: "L",
      walls: [380, 300, 300],
      island: true,
      door: "shaker",
      colors: { upper: "sage", lower: "sage", island: "sage" },
      paint: "matte",
      worktop: "calacatta",
      backsplash: "same",
      handle: "bar",
      handleColor: "gold",
      fridge: "steel",
      fridgePosition: "end",
      led: "warm",
      pendant: "black",
      pendantShape: "dome",
      spots: true,
      night: false,
      seating: "wood",
      table: "rect",
      plants: true,
      props: true,
      wallPaint: "white",
      floor: "porcelain-light",
    },
  } satisfies KitchenConfiguratorConfig,
};

export type SiteConfig = typeof siteConfig;
