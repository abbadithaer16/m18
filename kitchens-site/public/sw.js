/*
 * Minimal service worker: caches the site shell only (pages, Next.js
 * static bundles and fonts, logos and icons).
 * It never handles cross-origin requests, so wa.me, Google Maps and tel:
 * links always go straight to the network/OS. Gallery photos are left to
 * the normal browser cache.
 *
 * __BUILD_ID__ is replaced at build time (scripts/stamp-sw.mjs) so every
 * deploy gets a fresh cache and old ones are removed.
 */
const CACHE = "shell-__BUILD_ID__";
const SHELL = [
  "/",
  "/design/",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/images/web/logo.webp",
  "/images/web/logo-light.webp",
  // drawn on the downloaded design image
  "/images/logo-light.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("shell-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Only same-origin http(s). wa.me, maps and anything else external are never touched.
  if (url.origin !== self.location.origin || !url.protocol.startsWith("http")) return;

  // Pages: network first, cached shell when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && SHELL.includes(url.pathname)) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        })
        .catch(() => caches.match(url.pathname).then((hit) => hit || caches.match("/"))),
    );
    return;
  }

  // Hashed Next.js bundles, CSS and fonts never change: cache first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // Shell files (logos, icons, manifest): cache, refreshed in the background.
  if (SHELL.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then((hit) => {
        const update = fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => hit);
        return hit || update;
      }),
    );
  }
});
