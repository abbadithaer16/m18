"use client";

import { ChevronDown, ChevronUp, Download, LoaderCircle, Moon, RotateCcw, Sparkles, Sun } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";

import { normalizeState, resolveDimensions, resolveText } from "./defaults";
import { hasWebGL, isLowPowerDevice, isMobileDevice, prefersReducedMotion } from "./device";
import { fridgeFit, islandSlot } from "./fit";
import { WhatsAppGlyph } from "./icons";
import type { KitchenCanvasHandle } from "./KitchenCanvas";
import { buildMessage, summarize, whatsappUrl } from "./message";
import { composeSnapshot, downloadBlob } from "./snapshot";
import { STEP_KEYS, StepContent } from "./Steps";
import type { TargetChoice } from "./Steps";
import type { BrandInfo, KitchenConfiguratorConfig, KitchenState, WhatsAppTarget } from "./types";

const KitchenCanvas = dynamic(() => import("./KitchenCanvas"), { ssr: false, loading: () => null });

export interface KitchenConfiguratorProps {
  config: KitchenConfiguratorConfig;
  whatsapp: WhatsAppTarget;
  brand: BrandInfo;
  className?: string;
}

type Support = "checking" | "ok" | "none";
type Quality = "high" | "low";

/** `?quality=high|low` forces a quality level (handy on a slow demo laptop). */
function forcedQuality(): Quality | null {
  const q = new URLSearchParams(window.location.search).get("quality");
  return q === "high" || q === "low" ? q : null;
}

export function KitchenConfigurator({ config, whatsapp, brand, className = "" }: KitchenConfiguratorProps) {
  const text = useMemo(() => resolveText(config), [config]);
  const dims = useMemo(() => resolveDimensions(config), [config]);
  const idPrefix = useId().replace(/:/g, "");

  const [state, setState] = useState<KitchenState>(() => normalizeState(config.defaultState, config));
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState<TargetChoice>("all");
  const [expanded, setExpanded] = useState(true);
  const [support, setSupport] = useState<Support>("checking");
  const [quality, setQuality] = useState<Quality>("high");
  const [mobile, setMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const handleRef = useRef<KitchenCanvasHandle | null>(null);

  useEffect(() => {
    // Client-only capability checks, run once after mount.
    setSupport(hasWebGL() ? "ok" : "none");
    setQuality(forcedQuality() ?? (isLowPowerDevice() ? "low" : "high"));
    setMobile(isMobileDevice());
    setReducedMotion(prefersReducedMotion());
  }, []);
  const onWeak = useCallback(() => {
    if (!forcedQuality()) setQuality("low");
  }, []);

  const islandFits = islandSlot(state, dims) !== null;
  const fridge = fridgeFit(state, dims);
  // The island and fridge only count when they fit the chosen walls.
  const effective = useMemo<KitchenState>(
    () => ({ ...state, island: state.island && islandFits, fridge: fridge.slot ? state.fridge : "none" }),
    [state, islandFits, fridge.slot],
  );
  // Dragging a wall slider fires many events; let React skip stale rebuilds.
  const deferred = useDeferredValue(state);

  const update = useCallback((patch: Partial<KitchenState>) => setState((s) => ({ ...s, ...patch })), []);

  const message = buildMessage(effective, config, text, whatsapp, dims);
  const waHref = whatsappUrl(whatsapp.number, message);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const download = async () => {
    const view = handleRef.current?.snapshot();
    if (!view || busy) return;
    setBusy(true);
    try {
      const blob = await composeSnapshot(view, brand, text.snapshotTitle, summarize(effective, config, text, dims));
      if (blob) {
        downloadBlob(blob, "kitchen-design.png");
        setToast(text.downloaded);
      }
    } finally {
      setBusy(false);
    }
  };

  const stepKey = STEP_KEYS[step];
  const panelId = `${idPrefix}-panel`;
  const chip =
    "inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-sm font-bold text-graphite shadow-sm ring-1 ring-graphite/10 hover:bg-white";
  const round = "grid size-10 place-items-center rounded-full shadow-sm ring-1 ring-graphite/10";

  return (
    <div className={`flex flex-col lg:flex-row-reverse ${className}`}>
      {/* 3D view */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="relative min-h-[240px] flex-1 overflow-hidden bg-[#e9e6e0]">
          {support === "ok" && (
            <div
              className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
              role="img"
              aria-label={message.split("\n").slice(1).join("، ")}
            >
              <KitchenCanvas
                state={deferred}
                config={config}
                quality={quality}
                mobile={mobile}
                reducedMotion={reducedMotion}
                intro
                onReady={() => setReady(true)}
                onWeak={onWeak}
                handleRef={handleRef}
              />
            </div>
          )}
          {support !== "none" && !ready && (
            <div className="absolute inset-0 grid place-items-center" role="status">
              <span className="flex items-center gap-2 text-sm text-stone-ink">
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                {text.loading}
              </span>
            </div>
          )}
          {support === "none" && (
            <div className="absolute inset-0 grid place-items-center p-6">
              <p className="max-w-sm text-center text-sm text-stone-ink">{text.noWebgl}</p>
            </div>
          )}

          {/* Presets at the start, view buttons stacked at the end. */}
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <div className="pointer-events-auto flex flex-wrap gap-2">
              {config.presets.map((p) => (
                <button key={p.id} type="button" onClick={() => update(p.state)} className={chip}>
                  <Sparkles className="size-4 text-brand" aria-hidden="true" />
                  {p.label}
                </button>
              ))}
            </div>
            <div className="pointer-events-auto flex flex-col gap-2">
              {support === "ok" && (
                <button
                  type="button"
                  onClick={() => handleRef.current?.resetView()}
                  className={`${round} bg-white/95 text-graphite hover:bg-white`}
                  aria-label={text.resetView}
                  title={text.resetView}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => update({ night: !state.night })}
                aria-pressed={state.night}
                className={`${round} ${state.night ? "bg-graphite text-[#ffcf96]" : "bg-white/95 text-graphite hover:bg-white"}`}
                aria-label={text.nightButton}
                title={state.night ? text.dayButton : text.nightButton}
              >
                {state.night ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {ready && (
            <p className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center" aria-hidden="true">
              <span className="rounded-full bg-white/85 px-3 py-0.5 text-xs text-stone-ink">
                <span className="pointer-fine:hidden">{text.dragHint}</span>
                <span className="hidden pointer-fine:inline">{text.dragHintMouse}</span>
              </span>
            </p>
          )}

          <div aria-live="polite" className="pointer-events-none absolute inset-x-3 bottom-8 flex justify-center">
            {toast && <p className="rounded-md bg-graphite px-4 py-2.5 text-sm text-worktop shadow-lg">{toast}</p>}
          </div>
        </div>
        <p className="border-t border-stone/30 bg-worktop px-4 py-2 text-center text-xs leading-relaxed text-stone-ink">{text.note}</p>
      </div>

      {/* Steps: bottom sheet on phones, side panel on desktop */}
      <section
        aria-labelledby={`${idPrefix}-title`}
        className="relative z-10 flex max-h-[48dvh] flex-col rounded-t-lg border-t border-stone/30 bg-white shadow-[0_-8px_24px_rgb(29_31_33/0.08)] lg:max-h-none lg:w-[420px] lg:rounded-none lg:border-t-0 lg:border-e lg:shadow-none"
      >
        <button
          type="button"
          className="flex w-full flex-col items-center pt-2 pb-1 lg:hidden"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((v) => !v)}
        >
          <span className="h-1 w-10 rounded-full bg-stone/50" aria-hidden="true" />
          <span className="mt-1 inline-flex items-center gap-1 text-xs text-stone-ink">
            {expanded ? text.hideOptions : text.showOptions}
            {expanded ? <ChevronDown className="size-3.5" aria-hidden="true" /> : <ChevronUp className="size-3.5" aria-hidden="true" />}
          </span>
        </button>

        <h1
          id={`${idPrefix}-title`}
          className="sr-only lg:not-sr-only lg:px-6 lg:pt-6 lg:pb-4 lg:font-display lg:text-2xl lg:font-bold lg:text-graphite"
        >
          {text.title}
        </h1>

        <div
          role="tablist"
          aria-label={text.title}
          className="grid grid-cols-6 gap-0.5 px-2 lg:px-4"
          onKeyDown={(e) => {
            // Arrow keys move between steps; in RTL the next step is to the left.
            const last = STEP_KEYS.length - 1;
            const map: Record<string, number> = { ArrowLeft: step + 1, ArrowRight: step - 1, Home: 0, End: last };
            if (!(e.key in map)) return;
            e.preventDefault();
            const next = Math.min(last, Math.max(0, map[e.key]));
            setStep(next);
            setExpanded(true);
            document.getElementById(`${idPrefix}-tab-${STEP_KEYS[next]}`)?.focus();
          }}
        >
          {STEP_KEYS.map((key, i) => {
            const active = i === step;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                id={`${idPrefix}-tab-${key}`}
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                aria-controls={panelId}
                onClick={() => {
                  setStep(i);
                  setExpanded(true);
                }}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 whitespace-nowrap border-b-2 pb-1.5 pt-1 text-[11px] transition-colors sm:text-xs ${
                  active ? "border-brand font-bold text-graphite" : "border-transparent text-stone-ink hover:text-graphite"
                }`}
              >
                <span
                  className={`grid size-5 place-items-center rounded-full text-[11px] font-bold tabular-nums ${
                    active ? "bg-brand text-white" : "bg-stone/20 text-graphite"
                  }`}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                {text.steps[key]}
              </button>
            );
          })}
        </div>

        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${idPrefix}-tab-${stepKey}`}
          className={`relative min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-stone/25 px-4 pt-4 pb-3 lg:block lg:px-6 lg:pt-6 ${expanded ? "" : "hidden"}`}
        >
          <StepContent
            step={stepKey}
            state={state}
            config={config}
            text={text}
            islandFits={islandFits}
            fridgeNeededWall={fridge.neededWall}
            target={target}
            setTarget={setTarget}
            update={update}
            idPrefix={idPrefix}
          />
          <div className="mt-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="min-h-10 rounded-md px-3 text-sm text-stone-ink hover:text-graphite disabled:invisible"
            >
              {text.back}
            </button>
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEP_KEYS.length - 1, s + 1))}
              disabled={step === STEP_KEYS.length - 1}
              className="min-h-10 rounded-md border border-graphite/20 px-4 text-sm font-bold text-graphite hover:border-graphite disabled:invisible"
            >
              {text.next}
            </button>
          </div>
        </div>

        <div className="border-t border-stone/25 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:px-6 lg:pb-6">
          <div className="flex gap-2">
            {support === "ok" && (
              <button
                type="button"
                onClick={download}
                disabled={!ready || busy}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-graphite/25 bg-white px-2.5 text-[13px] font-bold text-graphite hover:border-graphite disabled:opacity-50 sm:gap-2 sm:px-3.5 sm:text-sm"
              >
                <Download className="size-4" aria-hidden="true" />
                {text.download}
              </button>
            )}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-brand px-2 text-[13px] font-bold text-white hover:bg-brand-dark sm:gap-2 sm:px-3 sm:text-sm"
            >
              <WhatsAppGlyph className="size-5 shrink-0" />
              {text.send}
            </a>
          </div>
          {support === "ok" && <p className="mt-2 text-xs leading-relaxed text-stone-ink">{text.attachHint}</p>}
        </div>
      </section>
    </div>
  );
}
