/**
 * Public types for the kitchen configurator. Everything client-specific
 * (catalogue, labels, presets, default design) comes in through a
 * `KitchenConfiguratorConfig`, so the folder can be dropped into another
 * site unchanged.
 */

export type LayoutId = "I" | "L" | "U";
export type DoorStyleId = "flat" | "shaker";
export type HandleTypeId = "bar" | "knob" | "gola";
export type WorktopKind = "marble" | "granite" | "concrete" | "wood";
export type WoodKind = "oak" | "walnut";

/** The design the visitor is building. Wall lengths are in centimetres. */
export interface KitchenState {
  layout: LayoutId;
  /** [main wall, side wall 1, side wall 2] in cm. I uses [0], L uses [0..1], U uses all three. */
  walls: [number, number, number];
  island: boolean;
  door: DoorStyleId;
  /** id from `config.finishes` */
  finish: string;
  /** id from `config.worktops` */
  worktop: string;
  handle: HandleTypeId;
  /** id from `config.handleColors` */
  handleColor: string;
}

export interface Option<T extends string = string> {
  id: T;
  label: string;
}

export interface LayoutOption extends Option<LayoutId> {
  /** Short description under the label, e.g. "جدار واحد". */
  hint: string;
}

export type FinishOption =
  | (Option & { kind: "solid"; color: string })
  | (Option & { kind: "wood"; wood: WoodKind; color: string });

export interface WorktopOption extends Option {
  kind: WorktopKind;
  /** Swatch colour for the UI. */
  color: string;
}

export interface HandleColorOption extends Option {
  color: string;
}

export interface KitchenPreset {
  id: string;
  label: string;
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
}

export interface ConfiguratorText {
  title: string;
  steps: { layout: string; door: string; finish: string; worktop: string; handles: string };
  wallLabels: [string, string, string];
  island: string;
  islandHint: string;
  islandNoSpace: string;
  handleColor: string;
  handleColorHidden: string;
  next: string;
  back: string;
  download: string;
  downloadShort: string;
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
  /** Labels used inside the WhatsApp message. */
  message: {
    title: string;
    layout: string;
    walls: string;
    island: string;
    door: string;
    finish: string;
    worktop: string;
    handles: string;
    yes: string;
    no: string;
  };
  snapshotTitle: string;
}

export interface KitchenConfiguratorConfig {
  layouts: LayoutOption[];
  wallLength: { min: number; max: number; step: number };
  doorStyles: Option<DoorStyleId>[];
  finishes: FinishOption[];
  worktops: WorktopOption[];
  handleTypes: Option<HandleTypeId>[];
  handleColors: HandleColorOption[];
  presets: KitchenPreset[];
  defaultState: KitchenState;
  /** Design shown in small previews (e.g. the home-page hero). */
  previewState: KitchenState;
  dimensions?: Partial<Dimensions>;
  text?: Partial<ConfiguratorText>;
}

/** What the configurator needs to send a design to WhatsApp. */
export interface WhatsAppTarget {
  /** International number without + or leading zeros, e.g. 9627XXXXXXXX */
  number: string;
  /** First line of every message, used by the owner to count site leads. */
  prefix: string;
}

export interface BrandInfo {
  name: string;
  /** Logo drawn on the dark strip of the downloaded image (optional). */
  logoOnDark?: string;
}
