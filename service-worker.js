/* EVOLA offline cache — network first, so a new version never stays stuck. */
const CACHE = "evola-v4.3.0";
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./upgrade.css",
  "./definitive.css",
  "./together.css",
  "./experience.css",
  "./house3d.css",
  "./planets.css",
  "./tender-messages.css",
  "./core.js",
  "./room.js",
  "./upgrade.js",
  "./bouquet.js",
  "./definitive.js",
  "./soundtrack.js",
  "./album.js",
  "./garden.js",
  "./characters.js",
  "./together.js",
  "./optimize.js",
  "./world-details.js",
  "./experience.js",
  "./house3d.js",
  "./planet-runtime.js",
  "./world-garden.js",
  "./world-atlas.js",
  "./world-winter.js",
  "./tender-messages.js",
  "./worlds.js",
  "./pwa.js",
  "./vendor/three.min.js",
  "./vendor/fonts/fonts.css",
  "./vendor/fonts/caveat-cyrillic-500-normal.woff2",
  "./vendor/fonts/caveat-cyrillic-600-normal.woff2",
  "./vendor/fonts/caveat-latin-500-normal.woff2",
  "./vendor/fonts/caveat-latin-600-normal.woff2",
  "./vendor/fonts/cormorant-garamond-cyrillic-400-normal.woff2",
  "./vendor/fonts/cormorant-garamond-cyrillic-500-normal.woff2",
  "./vendor/fonts/cormorant-garamond-cyrillic-600-normal.woff2",
  "./vendor/fonts/cormorant-garamond-cyrillic-700-normal.woff2",
  "./vendor/fonts/cormorant-garamond-latin-400-normal.woff2",
  "./vendor/fonts/cormorant-garamond-latin-500-normal.woff2",
  "./vendor/fonts/cormorant-garamond-latin-600-normal.woff2",
  "./vendor/fonts/cormorant-garamond-latin-700-normal.woff2",
  "./vendor/fonts/manrope-cyrillic-400-normal.woff2",
  "./vendor/fonts/manrope-cyrillic-500-normal.woff2",
  "./vendor/fonts/manrope-cyrillic-600-normal.woff2",
  "./vendor/fonts/manrope-cyrillic-700-normal.woff2",
  "./vendor/fonts/manrope-latin-400-normal.woff2",
  "./vendor/fonts/manrope-latin-500-normal.woff2",
  "./vendor/fonts/manrope-latin-600-normal.woff2",
  "./vendor/fonts/manrope-latin-700-normal.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("evola-") && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === "basic") {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === "navigate") {
      const fallback = await cache.match("./index.html");
      if (fallback) return fallback;
    }
    return Response.error();
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(networkFirst(request));
});

self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
