"use client";

import type { ReactNode } from "react";

import { DoorIcon, HandleIcon, LayoutIcon, WorktopSwatch } from "./icons";
import { formatMeters } from "./message";
import type { ConfiguratorText, KitchenConfiguratorConfig, KitchenState } from "./types";

export const STEP_KEYS = ["layout", "door", "finish", "worktop", "handles"] as const;
export type StepKey = (typeof STEP_KEYS)[number];

interface StepProps {
  step: StepKey;
  state: KitchenState;
  config: KitchenConfiguratorConfig;
  text: ConfiguratorText;
  islandFits: boolean;
  update: (patch: Partial<KitchenState>) => void;
  idPrefix: string;
}

const WALLS_PER_LAYOUT = { I: 1, L: 2, U: 3 } as const;

/** Selectable tile: a real radio input, so arrow keys and screen readers work. */
function Tile({
  name,
  checked,
  onSelect,
  children,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <label className="relative flex min-h-11 cursor-pointer select-none flex-col items-center justify-center gap-1 rounded-md border border-stone/45 bg-white px-2 py-2.5 text-center text-graphite transition-colors has-checked:border-graphite has-checked:bg-graphite has-checked:text-worktop has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
    </label>
  );
}

function Swatch({
  name,
  checked,
  onSelect,
  color,
  label,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  color: string;
  label: string;
}) {
  return (
    <label className="flex min-w-0 cursor-pointer select-none flex-col items-center gap-1.5 text-center">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span
        className="size-11 rounded-full border border-graphite/15 ring-offset-2 ring-offset-white transition-shadow peer-checked:ring-2 peer-checked:ring-graphite peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brand"
        style={{ backgroundColor: color }}
      />
      <span className="text-xs leading-tight text-graphite peer-checked:font-bold">{label}</span>
    </label>
  );
}

export function StepContent({ step, state, config, text, islandFits, update, idPrefix }: StepProps) {
  if (step === "layout") {
    const count = WALLS_PER_LAYOUT[state.layout];
    const { min, max, step: inc } = config.wallLength;
    return (
      <div className="space-y-5">
        <fieldset>
          <legend className="sr-only">{text.steps.layout}</legend>
          <div className="grid grid-cols-3 gap-2">
            {config.layouts.map((l) => (
              <Tile key={l.id} name={`${idPrefix}-layout`} checked={state.layout === l.id} onSelect={() => update({ layout: l.id })}>
                <LayoutIcon id={l.id} />
                <span className="text-sm font-bold">{l.label}</span>
                <span className="text-xs opacity-75">{l.hint}</span>
              </Tile>
            ))}
          </div>
        </fieldset>

        <div className="space-y-4">
          {Array.from({ length: count }, (_, i) => {
            const id = `${idPrefix}-wall-${i}`;
            return (
              <div key={i}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <label htmlFor={id} className="text-sm text-graphite">
                    {text.wallLabels[i]}
                  </label>
                  <output htmlFor={id} className="font-display text-sm font-bold tabular-nums text-graphite">
                    {formatMeters(state.walls[i])} {text.meters}
                  </output>
                </div>
                <input
                  id={id}
                  type="range"
                  className="range"
                  min={min}
                  max={max}
                  step={inc}
                  value={state.walls[i]}
                  aria-valuetext={`${formatMeters(state.walls[i])} ${text.meters}`}
                  onChange={(e) => {
                    const walls = [...state.walls] as KitchenState["walls"];
                    walls[i] = Number(e.target.value);
                    update({ walls });
                  }}
                />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={state.island && islandFits}
          disabled={!islandFits}
          onClick={() => update({ island: !state.island })}
          className="flex w-full items-center justify-between gap-4 rounded-md border border-stone/45 bg-white p-3 text-start disabled:cursor-not-allowed"
        >
          <span>
            <span className="block text-sm font-bold text-graphite">{text.island}</span>
            <span className="block text-xs text-stone-ink">{islandFits ? text.islandHint : text.islandNoSpace}</span>
          </span>
          <span
            className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
              state.island && islandFits ? "justify-end bg-brand" : "justify-start bg-stone/45"
            }`}
            aria-hidden="true"
          >
            <span className="size-5 rounded-full bg-white shadow-sm" />
          </span>
        </button>
      </div>
    );
  }

  if (step === "door") {
    return (
      <fieldset>
        <legend className="sr-only">{text.steps.door}</legend>
        <div className="grid grid-cols-2 gap-2">
          {config.doorStyles.map((d) => (
            <Tile key={d.id} name={`${idPrefix}-door`} checked={state.door === d.id} onSelect={() => update({ door: d.id })}>
              <DoorIcon id={d.id} />
              <span className="text-sm font-bold">{d.label}</span>
            </Tile>
          ))}
        </div>
      </fieldset>
    );
  }

  if (step === "finish") {
    return (
      <fieldset>
        <legend className="sr-only">{text.steps.finish}</legend>
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {config.finishes.map((f) => (
            <Swatch
              key={f.id}
              name={`${idPrefix}-finish`}
              checked={state.finish === f.id}
              onSelect={() => update({ finish: f.id })}
              color={f.color}
              label={f.label}
            />
          ))}
        </div>
      </fieldset>
    );
  }

  if (step === "worktop") {
    return (
      <fieldset>
        <legend className="sr-only">{text.steps.worktop}</legend>
        <div className="grid grid-cols-2 gap-2">
          {config.worktops.map((w) => (
            <Tile key={w.id} name={`${idPrefix}-worktop`} checked={state.worktop === w.id} onSelect={() => update({ worktop: w.id })}>
              <WorktopSwatch kind={w.kind} color={w.color} />
              <span className="text-sm font-bold">{w.label}</span>
            </Tile>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="sr-only">{text.steps.handles}</legend>
        <div className="grid grid-cols-3 gap-2">
          {config.handleTypes.map((h) => (
            <Tile key={h.id} name={`${idPrefix}-handle`} checked={state.handle === h.id} onSelect={() => update({ handle: h.id })}>
              <HandleIcon id={h.id} />
              <span className="text-sm font-bold">{h.label}</span>
            </Tile>
          ))}
        </div>
      </fieldset>
      {state.handle === "gola" ? (
        <p className="text-sm text-stone-ink">{text.handleColorHidden}</p>
      ) : (
        <fieldset>
          <legend className="mb-3 text-sm text-graphite">{text.handleColor}</legend>
          <div className="grid grid-cols-4 gap-x-2">
            {config.handleColors.map((c) => (
              <Swatch
                key={c.id}
                name={`${idPrefix}-handle-color`}
                checked={state.handleColor === c.id}
                onSelect={() => update({ handleColor: c.id })}
                color={c.color}
                label={c.label}
              />
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
