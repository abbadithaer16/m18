/**
 * Procedural CanvasTextures: wood grain, marble veins, granite, concrete and
 * floor tiles. No image files are loaded. Each texture is drawn once and
 * cached for the life of the page.
 *
 * Every texture tiles seamlessly: wavy lines use whole-period sine waves and
 * veins/blotches are drawn again at the opposite edges.
 */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import type { Texture } from "three";

import type { WoodKind, WorktopKind } from "./types";

const cache = new Map<string, Texture>();

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

/** `sizeCm`: how many centimetres one tile of the texture covers (u, v). */
function toTexture(c: HTMLCanvasElement, sizeCm: [number, number], anisotropy = 4) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.repeat.set(1 / sizeCm[0], 1 / sizeCm[1]);
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

/** Draw `fn` at the 9 wrapped offsets so shapes crossing an edge tile cleanly. */
function wrapped(w: number, h: number, fn: (dx: number, dy: number) => void) {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) fn(dx, dy);
}

const WOOD = {
  oak: { base: [198, 160, 114], dark: [146, 106, 66], light: [222, 190, 146] },
  walnut: { base: [108, 75, 52], dark: [58, 37, 24], light: [146, 104, 72] },
} as const;

/** Vertical wood grain (along v). */
export function woodTexture(kind: WoodKind): Texture {
  const key = `wood-${kind}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const W = 512;
  const H = 1024;
  const { c, ctx } = canvas(W, H);
  const pal = WOOD[kind];
  const rand = rng(kind === "oak" ? 11 : 29);
  const rgba = (rgb: readonly number[], a: number) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

  ctx.fillStyle = rgba(pal.base, 1);
  ctx.fillRect(0, 0, W, H);

  // Broad colour bands (different boards / growth zones)
  for (let i = 0; i < 18; i++) {
    const x = rand() * W;
    const bw = 10 + rand() * 60;
    const col = rand() > 0.5 ? pal.light : pal.dark;
    ctx.fillStyle = rgba(col, 0.05 + rand() * 0.08);
    for (const dx of [-W, 0, W]) ctx.fillRect(x + dx, 0, bw, H);
  }

  // Grain lines: whole-period waves so the texture tiles vertically.
  for (let i = 0; i < 170; i++) {
    const x0 = rand() * W;
    const k1 = 1 + Math.floor(rand() * 3);
    const k2 = 3 + Math.floor(rand() * 5);
    const a1 = 2 + rand() * 9;
    const a2 = rand() * 2.5;
    const p1 = rand() * Math.PI * 2;
    const p2 = rand() * Math.PI * 2;
    const dark = rand() > 0.25;
    ctx.strokeStyle = rgba(dark ? pal.dark : pal.light, 0.08 + rand() * 0.28);
    ctx.lineWidth = 0.6 + rand() * 2.2;
    for (const dx of [-W, 0, W]) {
      ctx.beginPath();
      for (let y = 0; y <= H; y += 8) {
        const t = (y / H) * Math.PI * 2;
        const x = x0 + dx + Math.sin(t * k1 + p1) * a1 + Math.sin(t * k2 + p2) * a2;
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  // Fine pores
  for (let i = 0; i < 2200; i++) {
    const x = rand() * W;
    const y = rand() * H;
    ctx.fillStyle = rgba(pal.dark, 0.08 + rand() * 0.18);
    ctx.fillRect(x, y, 1, 2 + rand() * 6);
  }

  const t = toTexture(c, [70, 140]);
  cache.set(key, t);
  return t;
}

/** White marble with soft clouds and branching grey veins. */
function marble(): Texture {
  const S = 1024;
  const { c, ctx } = canvas(S, S);
  const rand = rng(7);
  ctx.fillStyle = "#f3f2ef";
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 46; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const r = 60 + rand() * 220;
    const shade = rand() > 0.5 ? "214,211,206" : "236,234,230";
    const alpha = 0.18 + rand() * 0.12;
    wrapped(S, S, (dx, dy) => {
      const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, `rgba(${shade},${alpha})`);
      g.addColorStop(1, `rgba(${shade},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    });
  }

  const vein = (x: number, y: number, angle: number, steps: number, width: number, alpha: number, depth: number) => {
    const pts: [number, number][] = [[x, y]];
    let a = angle;
    for (let i = 0; i < steps; i++) {
      a += (rand() - 0.5) * 0.55;
      x += Math.cos(a) * 7;
      y += Math.sin(a) * 7;
      pts.push([x, y]);
      if (depth < 1 && rand() < 0.018) vein(x, y, a + (rand() - 0.5) * 1.6, steps * 0.4, width * 0.6, alpha * 0.8, depth + 1);
    }
    wrapped(S, S, (dx, dy) => {
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px + dx, py + dy) : ctx.lineTo(px + dx, py + dy)));
      ctx.strokeStyle = `rgba(160,156,152,${alpha * 0.16})`;
      ctx.lineWidth = width * 4;
      ctx.stroke();
      ctx.strokeStyle = `rgba(132,128,124,${alpha})`;
      ctx.lineWidth = width;
      ctx.stroke();
    });
  };
  for (let i = 0; i < 7; i++) {
    vein(rand() * S, rand() * S, rand() * Math.PI * 2, 60 + rand() * 80, 0.6 + rand() * 1.1, 0.22 + rand() * 0.25, 0);
  }
  return toTexture(c, [160, 160], 8);
}

/** Black granite: dense multi-tone speckle. */
function granite(): Texture {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const rand = rng(3);
  ctx.fillStyle = "#1d1e20";
  ctx.fillRect(0, 0, S, S);
  const tones = ["58,59,62", "82,83,87", "40,41,44", "120,121,126", "205,205,210"];
  for (let i = 0; i < 14000; i++) {
    const tone = rand() < 0.03 ? tones[4] : tones[Math.floor(rand() * 4)];
    ctx.fillStyle = `rgba(${tone},${0.35 + rand() * 0.5})`;
    const s = rand() < 0.85 ? 1 : 2 + rand() * 2;
    ctx.fillRect(rand() * S, rand() * S, s, s);
  }
  return toTexture(c, [60, 60]);
}

/** Concrete: mottled grey with pores and fine grain. */
function concrete(): Texture {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const rand = rng(5);
  ctx.fillStyle = "#9d9b96";
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 160; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const r = 12 + rand() * 90;
    const light = rand() > 0.5;
    wrapped(S, S, (dx, dy) => {
      const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, light ? "rgba(190,188,183,0.16)" : "rgba(110,108,104,0.14)");
      g.addColorStop(1, "rgba(150,150,150,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    });
  }
  const img = ctx.getImageData(0, 0, S, S);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 14;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(70,68,65,${0.2 + rand() * 0.35})`;
    ctx.beginPath();
    ctx.arc(rand() * S, rand() * S, 0.6 + rand() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c, [120, 120]);
}

export function worktopTexture(kind: WorktopKind): Texture {
  const key = `worktop-${kind}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const t = kind === "marble" ? marble() : kind === "granite" ? granite() : kind === "concrete" ? concrete() : woodTexture("oak");
  cache.set(key, t);
  return t;
}

/** Large pale porcelain floor tiles, 60 cm, with thin grout. Applied to a plane with 0..1 UVs. */
export function floorTexture(planeSizeCm: number): Texture {
  const key = "floor";
  let t = cache.get(key);
  if (!t) {
    const S = 512;
    const { c, ctx } = canvas(S, S);
    const rand = rng(17);
    ctx.fillStyle = "#dcd6cc";
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 40; i++) {
      const x = rand() * S;
      const y = rand() * S;
      const r = 30 + rand() * 120;
      const tone = rand() > 0.5 ? "240,238,234" : "214,209,202";
      wrapped(S, S, (dx, dy) => {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, `rgba(${tone},0.35)`);
        g.addColorStop(1, "rgba(220,214,204,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      });
    }
    ctx.fillStyle = "#c2baae";
    const half = S / 2;
    for (const p of [0, half]) {
      ctx.fillRect(p, 0, 2, S);
      ctx.fillRect(0, p, S, 2);
    }
    t = toTexture(c, [1, 1], 8);
    cache.set(key, t);
  }
  // One texture tile = 2 x 2 floor tiles = 120 cm
  t.repeat.set(planeSizeCm / 120, planeSizeCm / 120);
  return t;
}
