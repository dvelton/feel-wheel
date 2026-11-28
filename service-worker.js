const scopeKey = encodeURIComponent(self.registration.scope);
const cachePrefix = `feel-wheel::${scopeKey}::`;
const cacheName = `${cachePrefix}__ASSET_VERSION__`;
const assets = [
  "./",
  "./index.html",
  "./styles.css",
  "./src/app.js",
  "./src/data.js",
  "./src/model.js",
  "./assets/feel-wheel.png",
  "./icon.svg",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await Promise.all(assets.map(async (asset) => {
      const url = new URL(asset, self.registration.scope);
      const response = await fetch(new Request(url, { cache: "reload" }));
      if (!response.ok) throw new Error(`Unable to precache ${url.pathname}: ${response.status}`);
      await cache.put(new Request(url), response);
    }));
  })());
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith(cachePrefix) && key !== cacheName).map((key) => caches.delete(key)),
  )));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const cacheKey = new Request(`${url.origin}${url.pathname}`, { method: "GET" });
  event.respondWith((async () => {
    const cachePromise = caches.open(cacheName).catch(() => null);
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        event.waitUntil(cachePromise.then((cache) => cache?.put(cacheKey, response.clone())).catch(() => undefined));
        return response;
      }
      const cache = await cachePromise;
      return await cache?.match(cacheKey) || response;
    } catch {
      const cache = await cachePromise;
      return await cache?.match(cacheKey) || new Response("Offline", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
    }
  })());
});

