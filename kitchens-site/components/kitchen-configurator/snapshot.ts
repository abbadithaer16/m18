/**
 * Builds the downloadable PNG: the current 3D view with a dark strip
 * underneath carrying the brand and the chosen options, so the image still
 * makes sense when it is forwarded on WhatsApp without the message.
 */
import type { BrandInfo } from "./types";

function cssFont(variable: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v || fallback;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function composeSnapshot(
  view: HTMLCanvasElement,
  brand: BrandInfo,
  title: string,
  lines: string[],
): Promise<Blob | null> {
  const W = view.width;
  const unit = Math.max(0.8, W / 900);
  const pad = Math.round(28 * unit);
  const lineH = Math.round(30 * unit);
  const stripH = pad * 2 + Math.round(44 * unit) + lines.length * lineH;
  const out = document.createElement("canvas");
  out.width = W;
  out.height = view.height + stripH;
  const ctx = out.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(view, 0, 0);
  ctx.fillStyle = "#1D1F21";
  ctx.fillRect(0, view.height, W, stripH);

  const display = cssFont("--font-kufi", "sans-serif");
  const body = cssFont("--font-almarai", "sans-serif");
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  ctx.textBaseline = "top";

  const logo = brand.logoOnDark ? await loadImage(brand.logoOnDark) : null;
  const logoH = Math.round(40 * unit);
  const logoW = logo ? (logo.width / logo.height) * logoH : 0;
  const reserve = logo && logoW < W * 0.3 ? logoW + pad : 0;
  if (logo && reserve) ctx.drawImage(logo, pad, view.height + pad, logoW, logoH);

  const maxText = W - pad * 2 - reserve;
  let y = view.height + pad;
  ctx.fillStyle = "#F6F6F4";
  ctx.font = `700 ${Math.round(26 * unit)}px ${display}`;
  ctx.fillText(`${brand.name} — ${title}`, W - pad, y, maxText);
  y += Math.round(44 * unit);
  ctx.fillStyle = "#C9CDD1";
  ctx.font = `400 ${Math.round(19 * unit)}px ${body}`;
  for (const line of lines) {
    ctx.fillText(line, W - pad, y, maxText);
    y += lineH;
  }

  return new Promise((resolve) => out.toBlob((b) => resolve(b), "image/png"));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
