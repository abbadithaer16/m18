import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: `next build` writes the whole site to ./out
  output: "export",
  // /design -> /design/index.html, which every static host serves without rewrites
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // The repo root has its own package-lock.json (the AUREX Vite app);
  // pin Turbopack to this folder so it does not pick the parent as root.
  turbopack: { root: path.resolve(__dirname) },
  // Inline the (small) stylesheet into each page so it does not block the first paint.
  experimental: { inlineCss: true },
};

export default nextConfig;
