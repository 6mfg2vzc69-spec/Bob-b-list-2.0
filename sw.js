const CACHE_NAME = "bobs-list-v2026.12.30-2";

// Core shell + data — install must succeed even if a non-critical asset fails.
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./data/grocery.json",
  "./data/seasonality.json"
];

const ICON_ASSETS = [
  "./apple-touch-icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(CORE_ASSETS);
      await Promise.all(
        ICON_ASSETS.map((url) =>
          cache.add(url).catch((err) => {
            console.warn("[sw] optional asset failed:", url, err);
          })
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("bobs-list-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

async function offlineShell() {
  return (
    (await caches.match("./index.html")) ||
    (await caches.match("./")) ||
    (await caches.match("/index.html")) ||
    Response.error()
  );
}

// Network-first: try network, fall back to cache, update cache on success.
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (_) {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === "navigate" || request.destination === "document") {
      return offlineShell();
    }
    return Response.error();
  }
}

// Stale-while-revalidate: return cache immediately (if any), refresh in background.
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);

  return cached || (await networkPromise) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;

  // App shell (HTML, JS, CSS, manifest) → network-first so deploys show up quickly
  if (
    request.mode === "navigate" ||
    path.endsWith(".html") ||
    path.endsWith(".js") ||
    path.endsWith(".css") ||
    path.endsWith("manifest.json") ||
    path === "/" ||
    path.endsWith("/")
  ) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Data + icons → stale-while-revalidate (fast offline, still refreshes when online)
  if (
    path.includes("/data/") ||
    path.endsWith(".json") ||
    path.endsWith(".png") ||
    path.endsWith(".ico") ||
    path.endsWith(".svg") ||
    path.endsWith(".webp")
  ) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // Everything else → network-first with cache fallback
  event.respondWith(networkFirst(request));
});
