# AUREX / ONE

A cinematic, scroll-driven interactive launch site for the fictional
ultra-premium performance brand **AUREX** and its car, the **AUREX ONE**.

Built with React + Vite, Three.js / React Three Fiber / Drei, and GSAP +
ScrollTrigger. The 3D vehicle is procedurally modeled (no external GLB —
see notes below) and stays visible and physically "connected" through a
continuous, scroll-scrubbed camera and lighting sequence: hero → body →
wheels → headlights → interior → performance stats → configurator →
final CTA.

## Getting started

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
npm run preview   # serve the production build locally
```

## Second page: NOEMA concept (`/noema/`)

A separate, self-contained concept site for a fictional AI voice interface,
served at `/m18/noema/` (entry `noema/index.html`, code in `src-noema/`). A
GLSL particle field morphs between three states as you scroll (orb for
listening, spiral galaxy for thinking, brain for remembering), and the
"Try the three states" controls drive it directly. It shares dependencies
with AUREX but no application code. All copy and visuals are original.

## Third site: Leon Vasari filmography (`/vasari/`)

A plain HTML, CSS and JavaScript site (no framework, no build step) in
`public/vasari/`, served at `/m18/vasari/`. Built from the MotionSites
"Shelf Hero" prompt (`vasari-vhs-hero`, free tier) and extended into four
pages: the endless 3D VHS shelf with its paper-sheet film detail, a films
index, a biography and a retrospective programme. Leon Vasari and his films
are fictional; every page says so. The tape artwork is cropped from four
MotionSites image sheets loaded from their image proxy, as the prompt
specifies.

Ten real books share the home shelf with the films, in publication order:
*The Inner Game of Tennis* (W. Timothy Gallwey), *The 7 Habits of Highly
Effective People* (Stephen R. Covey), *The 48 Laws of Power* and *The Art of
Seduction* (Robert Greene), *Thinking, Fast and Slow* (Daniel Kahneman),
*Grit* (Angela Duckworth), *12 Rules for Life* (Jordan B. Peterson), *The
Psychology of Money* (Morgan Housel), *The Mountain Is You* (Brianna Wiest)
and *Think Again* (Adam Grant). Their covers are straightened from the owner's
photos and their spines are drawn in each cover's colours
(`public/vasari/assets/books/`). The caption and detail credit the author and
mark them as real books; the Films, Biography and Retrospective pages stay
films-only.

## Fourth site: Mostar City (`/mostar-city/`)

A plain HTML, CSS and JavaScript visitor guide to Mostar (no framework, no
build step) in `public/mostar-city/`, served at `/m18/mostar-city/`. Built
from the MotionSites "Mostar Guide" prompt (`mostar-guide`, free tier) and
extended into four pages: the cinematic scroll intro, the Old Bridge, the
bazaar and routes out of the city. Every path is relative, so the folder works
under any subpath, and Vite copies it into `dist/` unchanged.

- **Photographs and pin icons** are the prompt's own assets, converted from
  PNG to WebP and stored in `public/mostar-city/assets/`. The prompt loads them
  from a Figma Sites page and a CloudFront bucket and names no licence;
  MotionSites' Terms of Use (last updated 30 September 2026) license the prompt
  text and code, and say the sites you build are yours, but do not mention
  images or fonts. Their licence is unresolved.
- **Display font:** the prompt's Ogg Text Medium is a commercial typeface and
  no licence came with it, so the headings use the project's system fallback,
  `Georgia, serif`. No font file is shipped.
- `index.html` keeps a short base reset copied from the claude.ai version, so
  the opening composition matches it. On phones the sight cards start below
  the two-row header.
- The travel facts were written without checked sources. Verify them before
  relying on them.

## Fifth site: kitchens-site (separate Next.js app)

`kitchens-site/` is a standalone Next.js (App Router, TypeScript, Tailwind)
project for a kitchen company in Amman, with its own `package.json`, a 3D
kitchen configurator and a static export for Netlify. It shares nothing with
the Vite build at the repo root and is not part of the GitHub Pages deploy.
See `kitchens-site/README.md`.

## Project structure

```
src/
  data/content.js        All on-page copy + configurator option data
  state/                 Shared scene state + the React config context
    sceneState.js         Mutable, non-React state read every frame by
                           the R3F render loop (camera, vehicle, lights,
                           drag rotation, pointer parallax)
    ConfigContext.jsx      React context for the configurator's live
                           body color / wheel / interior selection
  hooks/
    useScrollScene.js      Ties a DOM section's own scroll range to
                           `sceneState` via a scrubbed GSAP timeline
    useDragRotate.js        Pointer drag-to-rotate with inertia
    useMediaQuery.js        Small responsive / reduced-motion helpers
  three/
    Vehicle.jsx             The car's glTF model (public/models), wired
                           to the configurator and scroll lighting
    ProceduralVehicle.jsx   Original procedural car, used as a fallback
                           if the model fails to load
    Wheel.jsx / Cockpit.jsx Parts of the procedural fallback
    Studio.jsx               Lighting rig, procedural environment probe,
                           reflective floor
    Experience.jsx           Scene root: camera damping, vehicle
                           rotation, pointer tracking
    SceneCanvas.jsx          <Canvas> host + performance/DPR settings
    palette.js / maths.js / cameraKeyframes.js
  components/              Reusable UI: Nav, Footer, Loader, Headline,
                           MagneticButton, Swatch
  sections/                One component per scroll scene (Hero,
                           SceneBody, SceneWheels, SceneLight,
                           SceneInterior, Stats, Configurator, FinalCTA)
```

## Notes on the vehicle model

The car is rendered from `public/models/delorean-dmc12.glb` (4.5 MB), adapted
from **[1985 DeLorean DMC-12 Time Machine (BTTF)](https://sketchfab.com/3d-models/1985-delorean-dmc-12-time-machine-bttf-6fdfe2e2adba4886b48cc523871e88be)**
by VTX, licensed **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)**:

- **Attribution:** the credit in the site footer must stay.
- **NonCommercial:** this site may not be used commercially while it ships
  this model.
- **ShareAlike:** the adapted `.glb` is distributed under the same licence.

DeLorean and Back to the Future are trademarks of their respective owners;
this is a non-commercial fan/portfolio use.

Changes made to the source asset (with gltf-transform, 28 MB → 4.5 MB):
transmission dropped, geometry welded and simplified 461k → 238k triangles
(error-bounded), textures capped at 1024 px as WebP, meshopt compression
(decoded by the bundled meshopt decoder, no CDN).

At runtime `src/three/Vehicle.jsx` scales the model by 0.75 to real DMC-12
size and turns it so the front faces +X. All model-specific settings (file,
scale, which materials are paint, rims, interior and lamps) are in its
`MODEL` block. The configurator tints the brushed-stainless body, rims and
interior; the scroll state drives head- and tail-lamp emission. If the model
fails to load, the original procedural car (`ProceduralVehicle.jsx`) is
shown instead.

## Performance notes

- Adaptive DPR (`@react-three/drei`'s `AdaptiveDpr` + `PerformanceMonitor`)
- Shadows and reflective-floor blur are disabled on mobile
- The environment lighting is a procedurally baked probe (drei
  `Lightformer`s) rather than a fetched HDRI, so there's no runtime
  network dependency for the render to look correct
- `prefers-reduced-motion` disables the magnetic-button hover motion and
  all CSS keyframe/transition animation
