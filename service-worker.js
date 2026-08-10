/* Saúde 365 — Service Worker (v2, mais robusto)
   Estratégia cache-first: uma vez guardado, o app abre instantaneamente
   e de forma confiável mesmo sem internet. */

const CACHE_NAME = 'saude365-shell-v2';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(APP_SHELL.map((url) => cache.add(url)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const isNav = event.request.mode === 'navigate';
  const key = isNav ? './index.html' : event.request;

  event.respondWith(
    caches.match(key).then((cached) => {
      if (cached) {
        fetch(event.request).then((res) => {
          if (res && res.ok) caches.open(CACHE_NAME).then((c) => c.put(key, res));
        }).catch(() => {});
        return cached;
      }
      return fetch(event.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(key, copy));
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
