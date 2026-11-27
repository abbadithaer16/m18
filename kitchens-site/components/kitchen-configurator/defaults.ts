import type { ConfiguratorText, Dimensions, KitchenConfiguratorConfig, KitchenState } from "./types";

/** Standard cabinet proportions in centimetres. */
export const DEFAULT_DIMENSIONS: Dimensions = {
  baseHeight: 87,
  baseDepth: 60,
  plinth: 10,
  worktop: 3,
  wallHeight: 70,
  wallDepth: 35,
  wallBottom: 145,
  tallHeight: 220,
  module: 60,
  shakerFrame: 6,
};

/** Interface copy (Jordanian Arabic). Override any key with `config.text`. */
export const DEFAULT_TEXT: ConfiguratorText = {
  title: "صمّم مطبخك",
  steps: {
    layout: "الشكل",
    door: "الباب",
    finish: "اللون",
    worktop: "السطح",
    handles: "المقابض",
  },
  wallLabels: ["الجدار الرئيسي", "الجدار الجانبي", "الجدار الجانبي الثاني"],
  island: "جزيرة بالنص",
  islandHint: "جزيرة قدام المطبخ",
  islandNoSpace: "المساحة ما بتكفي لجزيرة بهالقياسات.",
  handleColor: "لون المقبض",
  handleColorHidden: "الجولا مقبض مخفي، ما إله لون ظاهر.",
  next: "التالي",
  back: "السابق",
  download: "نزّل الصورة",
  downloadShort: "الصورة",
  downloaded: "نزلت الصورة. أرفقها بمحادثة واتساب.",
  send: "ابعت التصميم على واتساب",
  attachHint: "نزّل الصورة أول، وبعدين أرفقها بمحادثة واتساب.",
  resetView: "رجّع الزاوية",
  dragHint: "اسحب للتدوير، وقرّب بإصبعين",
  dragHintMouse: "اسحب للتدوير، وقرّب بعجلة الماوس",
  loading: "عم نجهّز المطبخ…",
  noWebgl: "جهازك ما بيدعم العرض ثلاثي الأبعاد. بتقدر تختار وتبعت التصميم عادي.",
  note: "هاد تصوّر تقريبي للمساعدة بالاختيار، التصميم النهائي والأسعار بعد زيارة القياس.",
  meters: "م",
  showOptions: "اعرض الخيارات",
  hideOptions: "صغّر الخيارات",
  message: {
    title: "تصميم مطبخ",
    layout: "الشكل",
    walls: "الجدران",
    island: "جزيرة",
    door: "الباب",
    finish: "اللون",
    worktop: "السطح",
    handles: "المقابض",
    yes: "نعم",
    no: "لا",
  },
  snapshotTitle: "تصميم مبدئي",
};

export function resolveText(config: KitchenConfiguratorConfig): ConfiguratorText {
  const t = config.text ?? {};
  return {
    ...DEFAULT_TEXT,
    ...t,
    steps: { ...DEFAULT_TEXT.steps, ...(t.steps ?? {}) },
    message: { ...DEFAULT_TEXT.message, ...(t.message ?? {}) },
  };
}

export function resolveDimensions(config: KitchenConfiguratorConfig): Dimensions {
  return { ...DEFAULT_DIMENSIONS, ...(config.dimensions ?? {}) };
}

export function clampState(state: KitchenState, config: KitchenConfiguratorConfig): KitchenState {
  const { min, max } = config.wallLength;
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v)));
  return { ...state, walls: [clamp(state.walls[0]), clamp(state.walls[1]), clamp(state.walls[2])] };
}
