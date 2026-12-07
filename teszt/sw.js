// Spice Adminisztráció – Service Worker
// Csak egy feladata van: ha nincs internet, az oldal helyett az offline.html jelenjen meg.
// Az offline.html módosításakor emeld a verziószámot (v1 -> v2), hogy a régi cache törlődjön.
const CACHE = 'spice-teszt-offline-v1';
const OFFLINE_URL = './offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([OFFLINE_URL, '../icon-192.png']))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k.startsWith('spice-teszt-') && k !== CACHE).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  // Csak az oldalbetöltéseket kezeljük; a Supabase-, CDN- és egyéb kérések érintetlenül mennek tovább.
  if (event.request.mode !== 'navigate') return;

  event.respondWith((async () => {
    try {
      return await fetch(event.request);
    } catch (err) {
      const cache = await caches.open(CACHE);
      return (await cache.match(OFFLINE_URL)) || Response.error();
    }
  })());
});
