import type {
  CabinetColor,
  ColorRef,
  ConfiguratorText,
  Dimensions,
  KitchenConfiguratorConfig,
  KitchenState,
} from "./types";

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
  ceiling: 270,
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
    extras: "الإضافات",
  },
  wallLabels: ["الجدار الرئيسي", "الجدار الجانبي", "الجدار الجانبي الثاني"],
  island: "جزيرة بالنص",
  islandHint: "جزيرة قدام المطبخ",
  islandNoSpace: "المساحة ما بتكفي لجزيرة بهالقياسات.",
  colorTargets: { all: "الكل", upper: "العلوية", lower: "السفلية", island: "الجزيرة" },
  colorTargetsFull: { upper: "الخزاين العلوية", lower: "الخزاين السفلية", island: "الجزيرة" },
  colorTargetsLegend: "لون الخزاين",
  sameForAll: "نفس اللون للكل",
  customColor: "لون خاص",
  customColorLabel: "لون خاص",
  selectedColor: "اللون المختار",
  paintFinish: "اللمعة",
  woodFinishNote: "الخشب بضل ساتان.",
  worktopTitle: "السطح",
  backsplashTitle: "الجدار بين الخزاين",
  handleStyle: "شكل المقبض",
  handleColor: "لون المقبض",
  handleColorHidden: "الجولا مقبض مخفي، ما إله لون ظاهر.",
  fridge: "الثلاجة",
  fridgePosition: "مكانها",
  fridgeTooShort: "الجدار الرئيسي قصير على الثلاجة. جرّب {length} م أو أكثر.",
  lighting: "الإضاءة",
  led: "LED تحت الخزاين",
  pendants: "ثريات فوق الجزيرة",
  pendantShape: "شكل الثريا",
  pendantsNeedIsland: "الثريات بتطلع لما تكون في جزيرة.",
  spots: "سبوتات بالسقف",
  night: "وضع الليل 🌙",
  nightButton: "وضع الليل",
  dayButton: "وضع النهار",
  seating: "الطاولات والكراسي",
  tableShape: "شكل الطاولة",
  plants: "الزريعة",
  plantsHint: "نبتة كبيرة، أعشاب جنب المجلى",
  props: "لمسات صغيرة",
  propsHint: "صحن فواكه، ماكينة قهوة، لوح تقطيع، غلاية",
  room: "الغرفة",
  wallPaint: "دهان الجدران",
  floor: "الأرضية",
  next: "التالي",
  back: "السابق",
  download: "نزّل الصورة",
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
  yes: "نعم",
  no: "لا",
  message: {
    title: "تصميم مطبخ",
    layout: "الشكل",
    walls: "الجدران",
    island: "جزيرة",
    door: "الباب",
    color: "اللون",
    colors: "الألوان",
    upper: "علوي",
    lower: "سفلي",
    islandColor: "جزيرة",
    worktop: "السطح",
    backsplash: "الجدار",
    handles: "المقابض",
    fridge: "الثلاجة",
    lighting: "الإضاءة",
    night: "وضع الليل",
    seating: "الجلسة",
    plants: "زريعة",
    stools: "كراسي بار",
    chairs: "كراسي",
    table: "طاولة",
    pendants: "ثريات",
    spots: "سبوتات",
    none: "بدون",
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
    colorTargets: { ...DEFAULT_TEXT.colorTargets, ...(t.colorTargets ?? {}) },
  } as ConfiguratorText;
}

export function resolveDimensions(config: KitchenConfiguratorConfig): Dimensions {
  return { ...DEFAULT_DIMENSIONS, ...(config.dimensions ?? {}) };
}

/** Fill any missing field from the default design and clamp the walls. */
export function normalizeState(state: Partial<KitchenState>, config: KitchenConfiguratorConfig): KitchenState {
  const merged: KitchenState = {
    ...config.defaultState,
    ...state,
    colors: { ...config.defaultState.colors, ...(state.colors ?? {}) },
  };
  const { min, max } = config.wallLength;
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v)));
  merged.walls = [clamp(merged.walls[0]), clamp(merged.walls[1]), clamp(merged.walls[2])];
  return merged;
}

export function isCustomColor(ref: ColorRef) {
  return ref.startsWith("#");
}

/** Catalogue entry for a colour id, or a painted colour for a custom hex. */
export function findColor(config: KitchenConfiguratorConfig, ref: ColorRef): CabinetColor {
  if (isCustomColor(ref)) return { id: ref, label: ref.toUpperCase(), kind: "paint", color: ref };
  for (const g of config.colorGroups) {
    const hit = g.colors.find((c) => c.id === ref);
    if (hit) return hit;
  }
  return config.colorGroups[0].colors[0];
}

/** "سيج", or "لون خاص (#A1B2C3)" for a custom colour. */
export function colorName(config: KitchenConfiguratorConfig, ref: ColorRef, text: ConfiguratorText) {
  return isCustomColor(ref) ? `${text.customColorLabel} (${ref.toUpperCase()})` : findColor(config, ref).label;
}
