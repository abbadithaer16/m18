/**
 * Public types for the kitchen configurator. Everything client-specific
 * (catalogue, labels, presets, default design) comes in through a
 * `KitchenConfiguratorConfig`, so the folder can be dropped into another
 * site unchanged.
 */

export type LayoutId = "I" | "L" | "U";
export type DoorStyleId = "flat" | "shaker";
export type HandleTypeId = "bar" | "knob" | "gola";
export type PaintFinishId = "matte" | "gloss";
export type BacksplashKind = "same" | "subway" | "glass";
export type FridgeId = "steel" | "integrated" | "none";
export type FridgePosition = "start" | "end";
export type SeatingId = "wood" | "metal" | "none";
export type TableShapeId = "round" | "rect";
export type PendantShapeId = "dome" | "cylinder";
export type ColorTarget = "upper" | "lower" | "island";

/**
 * A cabinet colour: the id of a catalogue colour, or a custom "#RRGGBB"
 * picked with "لون خاص". Catalogue ids never start with "#".
 */
export type ColorRef = string;

/** The design the visitor is building. Lengths are in centimetres. */
export interface KitchenState {
  layout: LayoutId;
  /** [main wall, side wall 1, side wall 2] in cm. I uses [0], L uses [0..1], U uses all three. */
  walls: [number, number, number];
  island: boolean;
  door: DoorStyleId;
  colors: Record<ColorTarget, ColorRef>;
  /** Painted colours only; wood always stays satin. */
  paint: PaintFinishId;
  /** id from `config.worktops` */
  worktop: string;
  /** id from `config.backsplashes` */
  backsplash: string;
  handle: HandleTypeId;
  /** id from `config.handleColors` */
  handleColor: string;
  fridge: FridgeId;
  fridgePosition: FridgePosition;
  /** id from `config.leds` */
  led: string;
  /** id from `config.pendants` ("none" = no pendants); only shown with an island */
  pendant: string;
  pendantShape: PendantShapeId;
  spots: boolean;
  night: boolean;
  seating: SeatingId;
  table: TableShapeId;
  plants: boolean;
  props: boolean;
  /** id from `config.wallPaints` */
  wallPaint: string;
  /** id from `config.floors` */
  floor: string;
}

export interface Option<T extends string = string> {
  id: T;
  label: string;
}

export interface LayoutOption extends Option<LayoutId> {
  /** Short description under the label, e.g. "جدار واحد". */
  hint: string;
}

/** Procedural wood: tint, grain darkness and how large one grain repeat is. */
export interface WoodParams {
  base: string;
  dark: string;
  light: string;
  /** Width in cm covered by one tile of grain (bigger = wider grain). */
  grainScale: number;
  seed: number;
}

export type CabinetColor =
  | (Option & { kind: "paint"; color: string })
  | (Option & { kind: "wood"; color: string; wood: WoodParams });

export interface ColorGroup {
  id: string;
  label: string;
  colors: CabinetColor[];
}

export type WorktopKind = "marble" | "granite" | "quartz" | "concrete" | "wood" | "terrazzo";

export interface WorktopOption extends Option {
  kind: WorktopKind;
  /** Swatch colour for the UI and base colour of the texture. */
  color: string;
  /** Vein / speckle / chip colours used by the texture generator. */
  accents?: string[];
  /** Texture seed, so two marbles never look identical. */
  seed?: number;
  /** For kind "wood" */
  wood?: WoodParams;
  roughness?: number;
}

export interface BacksplashOption extends Option {
  kind: BacksplashKind;
}

export interface HandleColorOption extends Option {
  color: string;
}

export interface LedOption extends Option {
  /** Light colour, or null for "بدون". */
  color: string | null;
}

export interface PendantOption extends Option {
  /** Shade colour, or null for "بدون". */
  color: string | null;
  metal: boolean;
}

export interface WallPaintOption extends Option {
  color: string;
}

export interface FloorOption extends Option {
  kind: "porcelain" | "parquet";
  color: string;
  /** Grout or plank-gap colour */
  line: string;
}

export interface KitchenPreset {
  id: string;
  label: string;
  /** Presets set every option, so they always look the same. */
  state: Partial<KitchenState>;
}

/** Real cabinet proportions, in centimetres. */
export interface Dimensions {
  baseHeight: number;
  baseDepth: number;
  plinth: number;
  worktop: number;
  wallHeight: number;
  wallDepth: number;
  wallBottom: number;
  tallHeight: number;
  module: number;
  shakerFrame: number;
  ceiling: number;
}

export interface ConfiguratorText {
  title: string;
  steps: { layout: string; door: string; finish: string; worktop: string; handles: string; extras: string };
  wallLabels: [string, string, string];
  island: string;
  islandHint: string;
  islandNoSpace: string;
  colorTargets: { all: string; upper: string; lower: string; island: string };
  colorTargetsFull: { upper: string; lower: string; island: string };
  colorTargetsLegend: string;
  sameForAll: string;
  customColor: string;
  customColorLabel: string;
  selectedColor: string;
  paintFinish: string;
  woodFinishNote: string;
  worktopTitle: string;
  backsplashTitle: string;
  handleStyle: string;
  handleColor: string;
  handleColorHidden: string;
  fridge: string;
  fridgePosition: string;
  fridgeTooShort: string;
  lighting: string;
  led: string;
  pendants: string;
  pendantShape: string;
  pendantsNeedIsland: string;
  spots: string;
  night: string;
  nightButton: string;
  dayButton: string;
  seating: string;
  tableShape: string;
  plants: string;
  plantsHint: string;
  props: string;
  propsHint: string;
  room: string;
  wallPaint: string;
  floor: string;
  next: string;
  back: string;
  download: string;
  downloaded: string;
  send: string;
  attachHint: string;
  resetView: string;
  dragHint: string;
  dragHintMouse: string;
  loading: string;
  noWebgl: string;
  note: string;
  meters: string;
  showOptions: string;
  hideOptions: string;
  yes: string;
  no: string;
  /** Labels used in the WhatsApp message and on the downloaded image. */
  message: {
    title: string;
    layout: string;
    walls: string;
    island: string;
    door: string;
    color: string;
    colors: string;
    upper: string;
    lower: string;
    islandColor: string;
    worktop: string;
    backsplash: string;
    handles: string;
    fridge: string;
    lighting: string;
    night: string;
    seating: string;
    plants: string;
    stools: string;
    chairs: string;
    table: string;
    pendants: string;
    spots: string;
    none: string;
  };
  snapshotTitle: string;
}

export interface KitchenConfiguratorConfig {
  layouts: LayoutOption[];
  wallLength: { min: number; max: number; step: number };
  doorStyles: Option<DoorStyleId>[];
  colorGroups: ColorGroup[];
  paintFinishes: Option<PaintFinishId>[];
  worktops: WorktopOption[];
  backsplashes: BacksplashOption[];
  handleTypes: Option<HandleTypeId>[];
  handleColors: HandleColorOption[];
  fridges: Option<FridgeId>[];
  fridgePositions: Option<FridgePosition>[];
  leds: LedOption[];
  pendants: PendantOption[];
  pendantShapes: Option<PendantShapeId>[];
  seatings: Option<SeatingId>[];
  tableShapes: Option<TableShapeId>[];
  wallPaints: WallPaintOption[];
  floors: FloorOption[];
  presets: KitchenPreset[];
  defaultState: KitchenState;
  /** Design shown in small previews (e.g. the home-page hero). */
  previewState: KitchenState;
  dimensions?: Partial<Dimensions>;
  text?: Partial<Omit<ConfiguratorText, "steps" | "message" | "colorTargets">> & {
    steps?: Partial<ConfiguratorText["steps"]>;
    message?: Partial<ConfiguratorText["message"]>;
    colorTargets?: Partial<ConfiguratorText["colorTargets"]>;
  };
}

/** What the configurator needs to send a design to WhatsApp. */
export interface WhatsAppTarget {
  /** International number without + or leading zeros, e.g. 9627XXXXXXXX */
  number: string;
  /** First words of every message, used by the owner to count site leads. */
  prefix: string;
}

export interface BrandInfo {
  name: string;
  /** Logo drawn on the dark strip of the downloaded image (optional). */
  logoOnDark?: string;
}
