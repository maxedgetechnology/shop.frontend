const CACHE_NAME = "my247shop-cache-v1";
const ASSETS = [
  "/dashboard",
  "/my247shop-logo.png",
  "/manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Never intercept non-GET requests, navigation requests, or cross-origin API requests
  if (
    event.request.method !== "GET" ||
    event.request.mode === "navigate" ||
    new URL(event.request.url).origin !== self.location.origin
  ) {
    return;
  }
  // Try network first; only fall back to cache if cached asset exists, otherwise let network error handle normally
  event.respondWith(
    fetch(event.request).catch(async () => {
      const match = await caches.match(event.request);
      if (match) return match;
      throw new Error("Asset not cached");
    })
  );
});
