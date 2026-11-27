import type { ConfiguratorText, KitchenConfiguratorConfig, KitchenState, WhatsAppTarget } from "./types";

const WALL_COUNT = { I: 1, L: 2, U: 3 } as const;

/** 360 -> "3.6", 400 -> "4" */
export function formatMeters(cm: number) {
  return String(Number((cm / 100).toFixed(2)));
}

/** Human-readable summary of the design, one entry per message line. */
export function summarize(state: KitchenState, config: KitchenConfiguratorConfig, text: ConfiguratorText) {
  const t = text.message;
  const layout = config.layouts.find((l) => l.id === state.layout)?.label ?? state.layout;
  const walls = state.walls
    .slice(0, WALL_COUNT[state.layout])
    .map(formatMeters)
    .join(" + ");
  const door = config.doorStyles.find((d) => d.id === state.door)?.label ?? state.door;
  const finish = config.finishes.find((f) => f.id === state.finish)?.label ?? state.finish;
  const worktop = config.worktops.find((w) => w.id === state.worktop)?.label ?? state.worktop;
  const handleType = config.handleTypes.find((h) => h.id === state.handle)?.label ?? state.handle;
  const handleColor = config.handleColors.find((c) => c.id === state.handleColor)?.label ?? state.handleColor;
  // Gola has no visible handle colour; its label already says so, e.g. "جولا (مخفي)".
  const handles = state.handle === "gola" ? handleType : `${handleType} (${handleColor})`;

  return [
    `${t.layout}: ${layout} | ${t.walls}: ${walls} ${text.meters} | ${t.island}: ${state.island ? t.yes : t.no}`,
    `${t.door}: ${door} | ${t.finish}: ${finish} | ${t.worktop}: ${worktop} | ${t.handles}: ${handles}`,
  ];
}

export function buildMessage(
  state: KitchenState,
  config: KitchenConfiguratorConfig,
  text: ConfiguratorText,
  whatsapp: WhatsAppTarget,
) {
  return [`${whatsapp.prefix} — ${text.message.title}`, ...summarize(state, config, text)].join("\n");
}

export function whatsappUrl(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
