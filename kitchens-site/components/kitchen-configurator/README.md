# kitchen-configurator

A reusable 3D kitchen configurator (React Three Fiber) driven by one config
object. Copy this folder into another Next.js + Tailwind site to reuse it.

## Use

```tsx
// Full configurator page
import { KitchenConfigurator } from "@/components/kitchen-configurator/KitchenConfigurator";

<KitchenConfigurator
  className="h-full"
  config={siteConfig.configurator}          // KitchenConfiguratorConfig
  whatsapp={{ number: "9627XXXXXXXX", prefix: "حجز من الموقع ✅" }}
  brand={{ name: "Company name", logoOnDark: "/images/logo-light.png" }}
/>

// Small landing-page preview: shows `poster` first, loads 3D after idle
import { KitchenPreview } from "@/components/kitchen-configurator/KitchenPreview";

<KitchenPreview config={siteConfig.configurator} poster={<Image … />} />
```

Import from the individual files (as above) rather than `index.ts` in pages
that must stay light, so bundlers never pull in the configurator by accident.

## Config

`types.ts` documents every field. A client provides:

- `layouts`, `doorStyles`, `finishes`, `worktops`, `handleTypes`,
  `handleColors`: the catalogue, with labels.
- `wallLength`: slider range in cm (default 200–500, step 10).
- `presets`: one-tap designs, e.g. "like the showroom".
- `defaultState` (configurator) and `previewState` (preview).
- optional `dimensions` (cm) and `text` (any interface string; Arabic
  defaults live in `defaults.ts`).

## How it works

| File | Role |
|---|---|
| `plan.ts` | Builds the kitchen in cm from real proportions: base 87 high / 60 deep on a 10 cm plinth, 3 cm worktop, wall units 70 high / 35 deep from 145 cm, 220 cm tall unit, ~60 cm modules with standard narrower modules and fillers. Blind corners, sink, hob with built-in oven and hood, drawer stacks, end panels, island. Shaker doors are a 6 cm frame around a recessed panel. Everything is merged into one geometry per material (about ten draw calls). |
| `island.ts` | Island fit check, kept free of three.js so the UI bundle stays small. |
| `textures.ts` | Procedural `CanvasTexture`s: oak and walnut grain, marble veins, black granite, concrete, floor tiles. No image files. |
| `materials.ts` | Materials per finish, worktop and handle colour. |
| `KitchenCanvas.tsx` | The R3F scene, loaded with `next/dynamic` (`ssr: false`). `frameloop="demand"`, DPR capped at 1.5 (1 on weak devices), one shadow-casting light, contact shadows, OrbitControls with limits (never below the floor, clamped zoom, no pan), camera framing that fits the kitchen to the screen, PNG snapshot (`preserveDrawingBuffer`). |
| `KitchenConfigurator.tsx`, `Steps.tsx` | The five steps (bottom sheet on phones, side panel on desktop), preset buttons, download and WhatsApp actions. |
| `message.ts` | The WhatsApp message and summary lines. |
| `snapshot.ts` | Downloadable PNG: the view plus a dark strip with brand and choices. |
| `device.ts` | Reduced motion, Save-Data / slow network / weak device, WebGL checks. |

## Requirements in the host site

- `three`, `@react-three/fiber`, `@react-three/drei`, `lucide-react`.
- Tailwind theme colours `brand`, `brand-dark`, `graphite`, `worktop`,
  `stone`, `stone-ink`, a `font-display` family, and the `.range` slider
  styles (see `app/globals.css` in this site).
- Optional CSS variables `--font-kufi` and `--font-almarai`, used by the
  snapshot text.
