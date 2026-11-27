/**
 * Turns a KitchenState into geometry. Everything is built procedurally in
 * centimetres from the real cabinet proportions in `Dimensions`, then merged
 * into one BufferGeometry per material so the whole kitchen renders in about
 * ten draw calls (important for mid-range phones).
 *
 * Coordinates (world, cm): x runs along the main wall, y is up, z points out
 * of the main wall into the room (towards the default camera).
 *
 * Each cabinet run is built in its own local frame: u along the run, y up,
 * v away from the wall (fronts face +v). A run matrix maps it into the world.
 */
import { BoxGeometry, BufferGeometry, CylinderGeometry, Matrix4, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { ISLAND_DEPTH, islandSlot } from "./island";
import type { Dimensions, DoorStyleId, HandleTypeId, KitchenState } from "./types";

export type MatKey =
  | "front"
  | "carcass"
  | "worktop"
  | "splash"
  | "handle"
  | "gola"
  | "steel"
  | "glass"
  | "basin";

/** Materials whose textures need continuous world-space UVs. */
const TEXTURED: ReadonlySet<MatKey> = new Set<MatKey>(["front", "carcass", "worktop", "splash"]);

export interface RoomWall {
  /** centre of the wall plane, cm */
  position: [number, number, number];
  /** rotation about y, radians; the plane faces +z before rotation */
  rotationY: number;
  width: number;
  height: number;
}

export interface KitchenPlan {
  geometries: Partial<Record<MatKey, BufferGeometry>>;
  /** Bounding box of the cabinets, cm */
  bounds: { min: [number, number, number]; max: [number, number, number] };
  walls: RoomWall[];
  /** Whether an island fits with these wall lengths. */
  islandFits: boolean;
}

type Side = "start" | "end";
type CellKind = "module" | "filler" | "corner" | "hob" | "sink" | "hood";
interface Cell {
  u0: number;
  u1: number;
  kind: CellKind;
}

interface RunSpec {
  m: Matrix4;
  base: [number, number];
  wall: [number, number];
  cornerStart?: boolean;
  cornerEnd?: boolean;
  wallAtStart?: boolean;
  wallAtEnd?: boolean;
  exposedStart?: boolean;
  exposedEnd?: boolean;
  tall?: [number, number];
  /** Preferred position along the free part of the run, 0..1 */
  hob?: number;
  sink?: number;
  worktop: [number, number];
  splash: [number, number];
}

const GAP = 0.2; // half of the 4 mm gap between fronts
const FRONT_T = 1.8; // front thickness
const PANEL_T = 1.8; // end panel thickness
const STANDARD_WIDTHS = [50, 45, 40, 30];

const rotY = (angle: number, x: number, z: number) =>
  new Matrix4().makeRotationY(angle).setPosition(new Vector3(x, 0, z));

export function buildKitchen(state: KitchenState, dims: Dimensions): KitchenPlan {
  const b = new Builder(dims, state.door, state.handle);
  const D = dims.baseDepth;
  const WD = dims.wallDepth;
  const M = dims.module;
  const [A, B, C] = state.walls;
  const runs: RunSpec[] = [];
  const roomWalls: RoomWall[] = [];
  const wallH = 270;

  const island = state.island ? islandSlot(state, dims) : null;
  const islandEnd = island ? island.z0 + ISLAND_DEPTH + 2 : 0;

  if (state.layout === "I") {
    const tall = A >= 260;
    const end = tall ? A - M : A;
    runs.push({
      m: new Matrix4(),
      base: [0, end],
      wall: [0, end],
      exposedStart: true,
      exposedEnd: true,
      tall: tall ? [A - M, A] : undefined,
      sink: 0.2,
      hob: 0.8,
      worktop: [0, end],
      splash: [0, end],
    });
    roomWalls.push({ position: [A / 2, wallH / 2, 0], rotationY: 0, width: A + 300, height: wallH });
  } else if (state.layout === "L") {
    const tall = A >= 280;
    const end = tall ? A - M : A;
    runs.push({
      m: new Matrix4(),
      base: [0, end],
      wall: [0, end],
      cornerStart: true,
      wallAtStart: true,
      exposedEnd: true,
      tall: tall ? [A - M, A] : undefined,
      hob: 0.5,
      worktop: [0, end],
      splash: [0, end],
    });
    runs.push({
      m: rotY(Math.PI / 2, 0, B),
      base: [0, B - D],
      wall: [0, B - WD],
      exposedStart: true,
      sink: 0.45,
      worktop: [0, B - D - 2],
      splash: [0, B - 1],
    });
    const sideLen = Math.max(B, islandEnd) + 120;
    roomWalls.push({ position: [(A + 150) / 2, wallH / 2, 0], rotationY: 0, width: A + 150, height: wallH });
    roomWalls.push({ position: [0, wallH / 2, sideLen / 2], rotationY: Math.PI / 2, width: sideLen, height: wallH });
  } else {
    const tall = C >= 260;
    const end = tall ? C - M : C;
    runs.push({
      m: new Matrix4(),
      base: [0, A],
      wall: [0, A],
      cornerStart: true,
      cornerEnd: true,
      wallAtStart: true,
      wallAtEnd: true,
      sink: 0.5,
      worktop: [0, A],
      splash: [0, A],
    });
    runs.push({
      m: rotY(Math.PI / 2, 0, B),
      base: [0, B - D],
      wall: [0, B - WD],
      exposedStart: true,
      hob: 0.5,
      worktop: [0, B - D - 2],
      splash: [0, B - 1],
    });
    runs.push({
      m: rotY(-Math.PI / 2, A, 0),
      base: [D, end],
      wall: [WD, end],
      exposedEnd: true,
      tall: tall ? [C - M, C] : undefined,
      worktop: [D + 2, end],
      splash: [1, end],
    });
    const leftLen = Math.max(B, islandEnd) + 120;
    const rightLen = Math.max(C, islandEnd) + 120;
    roomWalls.push({ position: [A / 2, wallH / 2, 0], rotationY: 0, width: A, height: wallH });
    roomWalls.push({ position: [0, wallH / 2, leftLen / 2], rotationY: Math.PI / 2, width: leftLen, height: wallH });
    roomWalls.push({ position: [A, wallH / 2, rightLen / 2], rotationY: -Math.PI / 2, width: rightLen, height: wallH });
  }

  for (const run of runs) buildRun(b, run, dims);
  if (island) buildIsland(b, island, dims);

  // Bounds of the furniture, for camera framing and contact shadows.
  let maxZ = D + 2;
  if (state.layout !== "I") maxZ = Math.max(maxZ, B + PANEL_T);
  if (state.layout === "U") maxZ = Math.max(maxZ, C + PANEL_T);
  if (island) maxZ = Math.max(maxZ, islandEnd);
  let minX = state.layout === "I" ? -PANEL_T - 1 : 0;
  let maxX = state.layout === "U" ? A : A + PANEL_T + 1;
  if (island) {
    minX = Math.min(minX, island.x0 - 4);
    maxX = Math.max(maxX, island.x0 + island.length + 4);
  }

  return {
    geometries: b.merge(),
    bounds: { min: [minX, 0, 0], max: [maxX, dims.tallHeight, maxZ] },
    walls: roomWalls,
    islandFits: islandSlot(state, dims) !== null,
  };
}

/* ------------------------------------------------------------------ */
/* Runs                                                                 */
/* ------------------------------------------------------------------ */

function splitGap(u0: number, u1: number, M: number, fillerAtStart: boolean, out: Cell[]) {
  const len = u1 - u0;
  if (len <= 0.5) return;
  const n = Math.floor(len / M + 1e-6);
  let rest = len - n * M;
  const widths: number[] = Array.from({ length: n }, () => M);
  if (rest >= 30 - 1e-6) {
    const std = STANDARD_WIDTHS.find((w) => w <= rest + 1e-6) ?? 30;
    widths.push(std);
    rest -= std;
  }
  if (rest < 1 && widths.length > 0) {
    widths[widths.length - 1] += rest;
    rest = 0;
  }
  let u = u0;
  if (fillerAtStart && rest > 0) {
    out.push({ u0: u, u1: u + rest, kind: "filler" });
    u += rest;
  }
  for (const w of widths) {
    out.push({ u0: u, u1: u + w, kind: "module" });
    u += w;
  }
  if (!fillerAtStart && rest > 0) out.push({ u0: u, u1: u + rest, kind: "filler" });
}

/** Fill [s, e] around reserved cells with ~60 cm modules and fillers. */
function layoutCells(
  s: number,
  e: number,
  reserved: Cell[],
  M: number,
  wallAtStart: boolean,
  wallAtEnd: boolean,
): Cell[] {
  const sorted = [...reserved].sort((a, b) => a.u0 - b.u0);
  const out: Cell[] = [];
  let cursor = s;
  let prev: Cell | null = null;
  for (let i = 0; i <= sorted.length; i++) {
    const next = sorted[i] ?? null;
    const gapEnd = next ? next.u0 : e;
    const startIsWall = (cursor === s && wallAtStart) || prev?.kind === "corner";
    const endIsWall = (!next && wallAtEnd) || next?.kind === "corner";
    splitGap(cursor, gapEnd, M, startIsWall && !endIsWall, out);
    if (next) {
      out.push(next);
      cursor = next.u1;
      prev = next;
    }
  }
  return out;
}

/** Pick a module-aligned slot of width M inside [f0, f1], avoiding `taken`. */
function pickSlot(f0: number, f1: number, frac: number, M: number, taken: Cell[]): number | null {
  const count = Math.floor((f1 - f0) / M + 1e-6);
  if (count < 1) return null;
  const k = Math.round(frac * (count - 1));
  for (let d = 0; d < count * 2; d++) {
    const kk = k + (d % 2 === 0 ? d / 2 : -(d + 1) / 2);
    if (kk < 0 || kk >= count) continue;
    const u = f0 + kk * M;
    const clash = taken.some((t) => u < t.u1 + M * 0.99 && u + M > t.u0 - M * 0.99);
    if (!clash) return u;
  }
  return null;
}

function buildRun(b: Builder, run: RunSpec, dims: Dimensions) {
  const M = dims.module;
  const D = dims.baseDepth;
  const WD = dims.wallDepth;
  const [s, e] = run.base;
  const m = run.m;

  // Reserved cells on the base run: blind corners, sink and hob.
  const reserved: Cell[] = [];
  if (run.cornerStart) reserved.push({ u0: s, u1: s + D, kind: "corner" });
  if (run.cornerEnd) reserved.push({ u0: e - D, u1: e, kind: "corner" });
  const f0 = run.cornerStart ? s + D : s;
  const f1 = run.cornerEnd ? e - D : e;
  const appliances: Cell[] = [];
  if (run.sink !== undefined) {
    const u = pickSlot(f0, f1, run.sink, M, appliances);
    if (u !== null) appliances.push({ u0: u, u1: u + M, kind: "sink" });
  }
  if (run.hob !== undefined) {
    const u = pickSlot(f0, f1, run.hob, M, appliances);
    if (u !== null) appliances.push({ u0: u, u1: u + M, kind: "hob" });
  }
  reserved.push(...appliances);
  const baseCells = layoutCells(s, e, reserved, M, !!run.wallAtStart, !!run.wallAtEnd);

  // Drawer stacks either side of the hob.
  const hobIndex = baseCells.findIndex((c) => c.kind === "hob");
  const drawerIdx = new Set<number>();
  if (hobIndex >= 0) {
    for (const i of [hobIndex - 1, hobIndex + 1]) {
      const c = baseCells[i];
      if (c && c.kind === "module" && c.u1 - c.u0 >= 40) drawerIdx.add(i);
    }
  }

  const golaTop = b.handle === "gola";
  const baseTop = dims.baseHeight;
  const doorTop = golaTop ? baseTop - 7 : baseTop - 0.5;
  const doorBottom = dims.plinth + 0.5;

  // Carcass, plinth and the gola channel run the full base length.
  b.box(m, "carcass", s, e, dims.plinth, baseTop, 0, D - FRONT_T);
  b.box(m, "carcass", s, e, 0, dims.plinth, 0, D - 5);
  if (golaTop) b.box(m, "gola", s, e, doorTop + 0.3, baseTop - 0.3, D - FRONT_T, D - FRONT_T + 0.6);

  baseCells.forEach((c, i) => {
    const side: Side = i % 2 === 0 ? "end" : "start";
    if (c.kind === "corner") return;
    if (c.kind === "filler") {
      b.box(m, "front", c.u0 + GAP, c.u1 - GAP, doorBottom, doorTop, D - FRONT_T, D);
      return;
    }
    if (c.kind === "hob") {
      buildOvenAndHob(b, m, c, dims, doorBottom, doorTop);
      return;
    }
    if (c.kind === "sink") buildSink(b, m, c, dims);
    if (drawerIdx.has(i)) {
      b.drawers(m, c.u0, c.u1, doorBottom, doorTop, D, [0.26, 0.34, 0.4]);
    } else {
      b.doors(m, c.u0, c.u1, doorBottom, doorTop, D, side, "base");
    }
  });

  // Worktop and backsplash.
  const top = dims.baseHeight + dims.worktop;
  let [w0, w1] = run.worktop;
  if (run.exposedStart) w0 -= PANEL_T + 1;
  if (run.exposedEnd && !run.tall) w1 += PANEL_T + 1;
  b.box(m, "worktop", w0, w1, baseTop, top, 0, D + 2);
  b.box(m, "splash", run.splash[0], run.splash[1], top, dims.wallBottom, 0, 1);

  // End panels on exposed ends.
  if (run.exposedStart) b.box(m, "front", s - PANEL_T, s, 0, baseTop, 0, D);
  if (run.exposedEnd && !run.tall) b.box(m, "front", e, e + PANEL_T, 0, baseTop, 0, D);

  // Wall units, aligned with the hob for the hood.
  const [ws, we] = run.wall;
  const wallReserved: Cell[] = [];
  if (run.cornerStart) wallReserved.push({ u0: ws, u1: ws + WD, kind: "corner" });
  if (run.cornerEnd) wallReserved.push({ u0: we - WD, u1: we, kind: "corner" });
  const hob = appliances.find((a) => a.kind === "hob");
  if (hob) wallReserved.push({ u0: hob.u0, u1: hob.u1, kind: "hood" });
  const wallCells = layoutCells(ws, we, wallReserved, M, !!run.wallAtStart, !!run.wallAtEnd);
  const wb = dims.wallBottom;
  const wt = dims.wallBottom + dims.wallHeight;
  const golaWall = b.handle === "gola";

  wallCells.forEach((c, i) => {
    const side: Side = i % 2 === 0 ? "end" : "start";
    if (c.kind === "hood") {
      const hoodTop = wb + 30;
      b.box(m, "carcass", c.u0, c.u1, hoodTop, wt, 0, WD - FRONT_T);
      b.flap(m, c.u0, c.u1, hoodTop, wt, WD);
      b.box(m, "steel", c.u0 + 1, c.u1 - 1, wb + 15, hoodTop, 0, 48);
      b.box(m, "glass", c.u0 + 3, c.u1 - 3, wb + 16, wb + 18, 48, 48.4);
      b.box(m, "splash", c.u0, c.u1, wb, wb + 15, 0, 1);
      return;
    }
    b.box(m, "carcass", c.u0, c.u1, wb, wt, 0, WD - FRONT_T);
    if (c.kind === "corner") return;
    const y0 = golaWall ? wb - 2.5 : wb + 0.2;
    if (c.kind === "filler") {
      b.box(m, "front", c.u0 + GAP, c.u1 - GAP, y0, wt - 0.2, WD - FRONT_T, WD);
      return;
    }
    b.doors(m, c.u0, c.u1, y0, wt - 0.2, WD, side, "wall");
  });
  if (run.exposedStart) b.box(m, "front", ws - PANEL_T, ws, wb, wt, 0, WD);
  if (run.exposedEnd && !run.tall) b.box(m, "front", we, we + PANEL_T, wb, wt, 0, WD);
  // Finished top panel over the wall units.
  const capStart = run.exposedStart ? ws - PANEL_T : ws;
  const capEnd = run.exposedEnd && !run.tall ? we + PANEL_T : we;
  b.box(m, "front", capStart, capEnd, wt, wt + PANEL_T, 0, WD);

  if (run.tall) buildTall(b, m, run.tall, dims, run.exposedEnd ? "start" : "end");
}

function buildTall(b: Builder, m: Matrix4, [t0, t1]: [number, number], dims: Dimensions, side: Side) {
  const D = dims.baseDepth;
  const H = dims.tallHeight;
  b.box(m, "carcass", t0, t1, 0, dims.plinth, 0, D - 5);
  b.box(m, "carcass", t0 + PANEL_T, t1 - PANEL_T, dims.plinth, H - PANEL_T, 0, D - FRONT_T);
  b.box(m, "front", t0, t0 + PANEL_T, 0, H, 0, D);
  b.box(m, "front", t1 - PANEL_T, t1, 0, H, 0, D);
  b.box(m, "front", t0 + PANEL_T, t1 - PANEL_T, H - PANEL_T, H, 0, D - FRONT_T);
  const u0 = t0 + PANEL_T;
  const u1 = t1 - PANEL_T;
  const split = dims.wallBottom;
  b.front(m, u0 + GAP, u1 - GAP, dims.plinth + 0.5, split - 0.2, D);
  b.front(m, u0 + GAP, u1 - GAP, split + 0.2, H - PANEL_T - 0.2, D);
  if (b.handle !== "gola") {
    const hu = side === "end" ? u1 - 4 : u0 + 4;
    b.handleAt(m, hu, split - 0.2 - 6 - 15, D, "y", 30);
    b.handleAt(m, hu, split + 0.2 + 6 + 10, D, "y", 20);
  }
}

function buildOvenAndHob(b: Builder, m: Matrix4, c: Cell, dims: Dimensions, doorBottom: number, doorTop: number) {
  const D = dims.baseDepth;
  const ovenBottom = doorBottom + 17.5;
  // Drawer under the oven
  b.drawers(m, c.u0, c.u1, doorBottom, ovenBottom - 0.4, D, [1]);
  // Built-in oven: steel frame, black glass door, control strip, bar handle
  b.box(m, "steel", c.u0 + GAP, c.u1 - GAP, ovenBottom, doorTop, D - FRONT_T, D - 0.2);
  b.box(m, "glass", c.u0 + 2.5, c.u1 - 2.5, ovenBottom + 2, doorTop - 13, D - 0.2, D + 0.6);
  b.box(m, "glass", c.u0 + 2.5, c.u1 - 2.5, doorTop - 8, doorTop - 2.5, D - 0.2, D + 0.3);
  const cu = (c.u0 + c.u1) / 2;
  b.cyl(m, "steel", "u", [cu, doorTop - 10.5, D + 2.6], 0.7, c.u1 - c.u0 - 14);
  for (const du of [-(c.u1 - c.u0 - 16) / 2, (c.u1 - c.u0 - 16) / 2]) {
    b.cyl(m, "steel", "v", [cu + du, doorTop - 10.5, D + 1.2], 0.45, 2.8);
  }
  // Hob on the worktop: black glass with four gas burners
  const top = dims.baseHeight + dims.worktop;
  b.box(m, "glass", c.u0 + 4, c.u1 - 4, top, top + 0.6, 6, D - 4);
  for (const du of [-12, 12]) {
    for (const v of [18, 42]) {
      b.cyl(m, "gola", "y", [cu + du, top + 0.8, v], 5.5, 0.4, 20);
      b.cyl(m, "steel", "y", [cu + du, top + 1.2, v], 3, 0.8, 16);
    }
  }
}

function buildSink(b: Builder, m: Matrix4, c: Cell, dims: Dimensions) {
  const top = dims.baseHeight + dims.worktop;
  const cu = (c.u0 + c.u1) / 2;
  b.box(m, "steel", c.u0 + 5, c.u1 - 5, top, top + 0.3, 9, 52);
  b.box(m, "basin", c.u0 + 8, c.u1 - 8, top + 0.3, top + 0.45, 12, 49);
  b.cyl(m, "steel", "y", [cu, top + 16, 6], 1.4, 32, 16);
  b.cyl(m, "steel", "v", [cu, top + 31, 6 + 9], 1.1, 18, 16);
}

function buildIsland(
  b: Builder,
  island: { n: number; x0: number; z0: number; length: number },
  dims: Dimensions,
) {
  const m = new Matrix4().setPosition(new Vector3(island.x0, 0, island.z0));
  const L = island.length;
  const Dp = ISLAND_DEPTH;
  const M = dims.module;
  const baseTop = dims.baseHeight;
  const gola = b.handle === "gola";
  const doorTop = gola ? baseTop - 7 : baseTop - 0.5;
  const doorBottom = dims.plinth + 0.5;

  b.box(m, "carcass", 0, L, dims.plinth, baseTop, PANEL_T, Dp - FRONT_T);
  b.box(m, "carcass", 0, L, 0, dims.plinth, PANEL_T, Dp - 5);
  b.box(m, "front", 0, L, 0, baseTop, 0, PANEL_T);
  b.box(m, "front", -PANEL_T, 0, 0, baseTop, 0, Dp);
  b.box(m, "front", L, L + PANEL_T, 0, baseTop, 0, Dp);
  if (gola) b.box(m, "gola", 0, L, doorTop + 0.3, baseTop - 0.3, Dp - FRONT_T, Dp - FRONT_T + 0.6);

  for (let i = 0; i < island.n; i++) {
    const u0 = i * M;
    const u1 = u0 + M;
    const inner = i > 0 && i < island.n - 1;
    const drawers = island.n === 2 ? i === 1 : inner;
    if (drawers) b.drawers(m, u0, u1, doorBottom, doorTop, Dp, [0.26, 0.34, 0.4]);
    else b.doors(m, u0, u1, doorBottom, doorTop, Dp, i === 0 ? "end" : "start", "base");
  }
  const top = baseTop + dims.worktop;
  b.box(m, "worktop", -PANEL_T - 2, L + PANEL_T + 2, baseTop, top, -2, Dp + 2);
}

/* ------------------------------------------------------------------ */
/* Builder                                                              */
/* ------------------------------------------------------------------ */

class Builder {
  private parts = new Map<MatKey, BufferGeometry[]>();

  constructor(
    readonly dims: Dimensions,
    readonly door: DoorStyleId,
    readonly handle: HandleTypeId,
  ) {}

  private push(key: MatKey, g: BufferGeometry) {
    if (TEXTURED.has(key)) worldUV(g);
    const list = this.parts.get(key);
    if (list) list.push(g);
    else this.parts.set(key, [g]);
  }

  /** Axis-aligned box in run space, given by its extents. */
  box(m: Matrix4, key: MatKey, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number) {
    const w = u1 - u0;
    const h = y1 - y0;
    const d = v1 - v0;
    if (w <= 0.01 || h <= 0.01 || d <= 0.01) return;
    const g = new BoxGeometry(w, h, d);
    g.translate(u0 + w / 2, y0 + h / 2, v0 + d / 2);
    g.applyMatrix4(m);
    this.push(key, g);
  }

  cyl(
    m: Matrix4,
    key: MatKey,
    axis: "u" | "y" | "v",
    [u, y, v]: [number, number, number],
    radius: number,
    length: number,
    segments = 10,
  ) {
    const g = new CylinderGeometry(radius, radius, length, segments);
    if (axis === "u") g.rotateZ(Math.PI / 2);
    if (axis === "v") g.rotateX(Math.PI / 2);
    g.translate(u, y, v);
    g.applyMatrix4(m);
    this.push(key, g);
  }

  /** One door or drawer front (flat or shaker) whose face sits at v = face. */
  front(m: Matrix4, u0: number, u1: number, y0: number, y1: number, face: number) {
    const back = face - FRONT_T;
    if (this.door === "flat") {
      this.box(m, "front", u0, u1, y0, y1, back, face);
      return;
    }
    // Shaker: 6 cm frame (narrower on short drawer fronts) around a recessed panel.
    const f = Math.min(this.dims.shakerFrame, 0.24 * Math.min(u1 - u0, y1 - y0));
    this.box(m, "front", u0, u0 + f, y0, y1, back, face);
    this.box(m, "front", u1 - f, u1, y0, y1, back, face);
    this.box(m, "front", u0 + f, u1 - f, y0, y0 + f, back, face);
    this.box(m, "front", u0 + f, u1 - f, y1 - f, y1, back, face);
    this.box(m, "front", u0 + f, u1 - f, y0 + f, y1 - f, back, face - 0.8);
  }

  /** Door(s) for one module. Modules of 80 cm and more get a pair. */
  doors(m: Matrix4, u0: number, u1: number, y0: number, y1: number, face: number, side: Side, zone: "base" | "wall") {
    const w = u1 - u0;
    const leaves: { a: number; b: number; side: Side }[] =
      w >= 80
        ? [
            { a: u0, b: u0 + w / 2, side: "end" },
            { a: u0 + w / 2, b: u1, side: "start" },
          ]
        : [{ a: u0, b: u1, side }];
    for (const leaf of leaves) {
      const a = leaf.a + GAP;
      const c = leaf.b - GAP;
      this.front(m, a, c, y0, y1, face);
      if (this.handle === "gola") continue;
      const hu = leaf.side === "end" ? c - 4 : a + 4;
      if (this.handle === "knob") {
        this.knobAt(m, hu, zone === "base" ? y1 - 6 : y0 + 6, face);
      } else {
        const len = 16;
        this.handleAt(m, hu, zone === "base" ? y1 - 5 - len / 2 : y0 + 5 + len / 2, face, "y", len);
      }
    }
  }

  /** A stack of drawers; `parts` are height fractions from the top. */
  drawers(m: Matrix4, u0: number, u1: number, y0: number, y1: number, face: number, parts: number[]) {
    const a = u0 + GAP;
    const c = u1 - GAP;
    const total = y1 - y0;
    let top = y1;
    for (const p of parts) {
      const h = total * p;
      const bottom = Math.max(y0, top - h);
      this.front(m, a, c, bottom + GAP, top - GAP, face);
      if (this.handle !== "gola") {
        const yc = top - GAP - Math.min(5, (top - bottom) / 2);
        if (this.handle === "knob") this.knobAt(m, (a + c) / 2, yc, face);
        else this.handleAt(m, (a + c) / 2, yc, face, "u", Math.min(32, Math.max(12, (c - a) * 0.45)));
      }
      top = bottom;
    }
  }

  /** Lift-up front above the hood, handle along the bottom edge. */
  flap(m: Matrix4, u0: number, u1: number, y0: number, y1: number, face: number) {
    const a = u0 + GAP;
    const c = u1 - GAP;
    const bottom = this.handle === "gola" ? y0 - 2.5 : y0 + 0.2;
    this.front(m, a, c, bottom, y1 - 0.2, face);
    if (this.handle === "bar") this.handleAt(m, (a + c) / 2, y0 + 4, face, "u", 24);
    if (this.handle === "knob") this.knobAt(m, (a + c) / 2, y0 + 5, face);
  }

  /** Bar handle centred at (u, y) on a front whose face is at v = face. */
  handleAt(m: Matrix4, u: number, y: number, face: number, axis: "u" | "y", length: number) {
    if (this.handle === "knob") {
      this.knobAt(m, u, y, face);
      return;
    }
    const out = face + 2.6;
    this.cyl(m, "handle", axis, [u, y, out], 0.55, length, 10);
    const inset = length / 2 - 1.5;
    for (const s of [-inset, inset]) {
      const p: [number, number, number] = axis === "y" ? [u, y + s, face + 1.3] : [u + s, y, face + 1.3];
      this.cyl(m, "handle", "v", p, 0.4, 2.6, 8);
    }
  }

  knobAt(m: Matrix4, u: number, y: number, face: number) {
    this.cyl(m, "handle", "v", [u, y, face + 1], 0.8, 2, 12);
    this.cyl(m, "handle", "v", [u, y, face + 2.4], 1.5, 0.9, 16);
  }

  merge(): Partial<Record<MatKey, BufferGeometry>> {
    const out: Partial<Record<MatKey, BufferGeometry>> = {};
    for (const [key, list] of this.parts) {
      const merged = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      if (!merged) continue;
      merged.clearGroups();
      merged.computeBoundingSphere();
      out[key] = merged;
    }
    return out;
  }
}

const _size = new Vector3();

/**
 * World-space UVs in centimetres, so wood grain and marble veins run
 * continuously across neighbouring doors and worktops. For each face the
 * texture's v axis follows the longer side of the piece: grain runs up a
 * door, along a worktop, and along each rail and stile of a shaker frame.
 */
function worldUV(g: BufferGeometry) {
  g.computeBoundingBox();
  g.boundingBox!.getSize(_size);
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const uv = g.attributes.uv;
  const ext = [_size.x, _size.y, _size.z];
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    let p: number;
    let q: number;
    if (nx >= ny && nx >= nz) {
      p = 1;
      q = 2;
    } else if (ny >= nz) {
      p = 0;
      q = 2;
    } else {
      p = 0;
      q = 1;
    }
    const vAxis = ext[p] >= ext[q] ? p : q;
    const uAxis = vAxis === p ? q : p;
    const coord = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    uv.setXY(i, coord[uAxis], coord[vAxis]);
  }
  uv.needsUpdate = true;
}
