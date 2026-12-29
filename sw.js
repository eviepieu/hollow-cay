// Keeps the game playable offline. Tries the network first so updates show up, and falls back to the saved copy.
const CACHE = 'hollow-cay', FILES = ['./', 'index.html', 'manifest.webmanifest', 'jost.woff2', 'icon-192.png', 'icon-512.png', 'icon-mask.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(5000) });
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch { return (await cache.match(e.request, { ignoreSearch: true })) || Response.error(); }
  })());
});
