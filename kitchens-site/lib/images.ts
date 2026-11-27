import webImages from "@/lib/web-images.json";

export interface ImageRef {
  src: string;
  width: number;
  height: number;
}

const table = webImages as Record<string, ImageRef>;

/** Lighter WebP copy of a site image (see scripts/make-web-images.py), or the original. */
export function web(src: string, width: number, height: number): ImageRef {
  return table[src] ?? { src, width, height };
}
