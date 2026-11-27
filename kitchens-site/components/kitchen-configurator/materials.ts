import { Color, MeshStandardMaterial } from "three";

import type { MatKey } from "./plan";
import { woodTexture, worktopTexture } from "./textures";
import type { FinishOption, HandleColorOption, WorktopOption } from "./types";

export type MaterialSet = Record<MatKey, MeshStandardMaterial>;

/** Metal look per handle colour id; unknown ids fall back to a satin metal. */
function handleMaterial(option: HandleColorOption | undefined) {
  const color = option?.color ?? "#A7ABB0";
  if (option?.id === "black") return new MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.42 });
  if (option?.id === "gold") return new MeshStandardMaterial({ color, metalness: 1, roughness: 0.3 });
  return new MeshStandardMaterial({ color, metalness: 1, roughness: 0.28 });
}

export function createMaterials(
  finish: FinishOption | undefined,
  worktop: WorktopOption | undefined,
  handleColor: HandleColorOption | undefined,
): MaterialSet {
  // Cabinet fronts and their slightly darker carcass (it shows in the gaps
  // between doors and reads as the shadow line).
  let front: MeshStandardMaterial;
  let carcass: MeshStandardMaterial;
  if (finish?.kind === "wood") {
    const map = woodTexture(finish.wood);
    front = new MeshStandardMaterial({ map, roughness: 0.62 });
    carcass = new MeshStandardMaterial({ map, color: "#8f8f8f", roughness: 0.7 });
  } else {
    const c = new Color(finish?.color ?? "#ECEAE4");
    front = new MeshStandardMaterial({ color: c, roughness: 0.5 });
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    const dark = new Color().setHSL(hsl.h, hsl.s, Math.max(0.04, hsl.l * 0.62));
    carcass = new MeshStandardMaterial({ color: dark, roughness: 0.7 });
  }

  const kind = worktop?.kind ?? "marble";
  const map = worktopTexture(kind);
  const roughness = { marble: 0.22, granite: 0.3, concrete: 0.85, wood: 0.55 }[kind];
  const top = new MeshStandardMaterial({ map, roughness });
  // Backsplash in the same stone; with a wood worktop, a plain painted wall.
  const splash =
    kind === "wood"
      ? new MeshStandardMaterial({ color: "#e9e5de", roughness: 0.9 })
      : new MeshStandardMaterial({ map, roughness: Math.min(0.9, roughness + 0.08) });

  return {
    front,
    carcass,
    worktop: top,
    splash,
    handle: handleMaterial(handleColor),
    gola: new MeshStandardMaterial({ color: "#3b3d40", metalness: 0.7, roughness: 0.4 }),
    steel: new MeshStandardMaterial({ color: "#c3c6ca", metalness: 1, roughness: 0.32 }),
    glass: new MeshStandardMaterial({ color: "#0b0c0d", metalness: 0.3, roughness: 0.12 }),
    basin: new MeshStandardMaterial({ color: "#6f7377", metalness: 1, roughness: 0.45 }),
  };
}

export function disposeMaterials(set: MaterialSet) {
  // Textures are cached and shared; only the materials are disposed.
  for (const m of Object.values(set)) m.dispose();
}
