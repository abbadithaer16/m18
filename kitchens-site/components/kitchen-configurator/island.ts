/**
 * Island fit check. Kept free of three.js so the configurator UI can use it
 * without pulling the 3D engine into the page's first bundle.
 */
import type { Dimensions, KitchenState } from "./types";

/** Walkway between the cabinet runs and the island, cm. */
export const AISLE = 110;
export const ISLAND_DEPTH = 90;

/** Islands: how many 60 cm modules fit, and where. */
export function islandSlot(state: KitchenState, dims: Dimensions) {
  const [A] = state.walls;
  const M = dims.module;
  let x0: number;
  let x1: number;
  if (state.layout === "I") {
    x0 = 20;
    x1 = A - 20;
  } else if (state.layout === "L") {
    x0 = dims.baseDepth + 90;
    x1 = A - 10;
  } else {
    x0 = dims.baseDepth + 90;
    x1 = A - dims.baseDepth - 90;
  }
  const n = Math.min(4, Math.floor((x1 - x0) / M));
  if (n < 2) return null;
  const length = n * M;
  const cx = (x0 + x1) / 2;
  return { n, x0: cx - length / 2, z0: dims.baseDepth + AISLE, length };
}

