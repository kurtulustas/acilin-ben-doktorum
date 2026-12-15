const CACHE_NAME = 'acilin-ben-doktorum-v10-0';
const ASSETS = [
  './',
  './index.html',
  './liquid_glass.css',
  './cases.js',
  './phone_life.js',
  './console_online.js',
  './expansion.js',
  './graphics_hd.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    self.skipWaiting();
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(ASSETS);
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok && response.type === 'basic') {
        const cacheUpdate = caches.open(CACHE_NAME)
          .then(cache => cache.put(event.request, response.clone()))
          .catch(() => {});
        event.waitUntil(cacheUpdate);
      }
      return response;
    } catch (_) {
      try {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        const fallback = await caches.match('./index.html');
        if (fallback) return fallback;
      } catch (_) {
        // Cache storage can be unavailable while offline.
      }
      return new Response('Offline', {
        status: 503,
        statusText: 'Offline'
      });
    }
  })());
});
