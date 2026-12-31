// Offline-Betrieb: mit Internet immer die neueste Fassung, ohne Internet die zuletzt geladene.
const VORRAT = 'ausmalen';
const DATEIEN = ['./', 'style.css', 'motive.js', 'zahlenbilder.js', 'zahlentiere.js', 'zahlensafari.js', 'zahlensilvester.js', 'zahlentiere2.js', 'flaechen.js', 'eimer.js', 'speicher.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VORRAT).then(v => v.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const ausVorrat = () => caches.match(e.request, { ignoreSearch: true });
  const ausNetz = fetch(e.request.url, { cache: 'no-cache' }).then(async a => {
    if (a.ok) await (await caches.open(VORRAT)).put(e.request, a.clone());
    return a;
  });
  // Bei langsamem Netz nach 2,5 Sekunden den Vorrat nehmen.
  const zuLangsam = new Promise(gut => setTimeout(gut, 2500)).then(ausVorrat).then(a => a || ausNetz);
  e.respondWith(Promise.race([ausNetz, zuLangsam]).catch(async () => (await ausVorrat()) || Response.error()));
  e.waitUntil(ausNetz.catch(() => {}));
});
