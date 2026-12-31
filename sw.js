// Die App startet immer sofort aus dem Vorrat, auch ohne Internet. Danach fragt app.js hier nach,
// ob es eine neuere Fassung gibt ('pruefe'). Neue Dateien müssen in DATEIEN stehen.
const VORRAT = 'ausmalen';
const DATEIEN = ['./', 'style.css', 'motive.js', 'zahlenbilder.js', 'zahlentiere.js', 'zahlensafari.js', 'zahlensilvester.js', 'zahlentiere2.js', 'zahlenparty.js', 'flaechen.js', 'eimer.js', 'speicher.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VORRAT).then(v => v.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(a => a || fetch(e.request)));
});

// Holt alle Dateien und tauscht den Vorrat nur im Ganzen aus, damit nie alte und neue Dateien gemischt sind.
async function pruefe() {
  const vorrat = await caches.open(VORRAT);
  const neue = await Promise.all(DATEIEN.map(d => fetch(d, { cache: 'no-cache' })));
  if (!neue.every(a => a.ok)) return;
  const gleich = await Promise.all(neue.map(async (a, i) => {
    const alt = await vorrat.match(DATEIEN[i]);
    if (!alt) return false;
    const [x, y] = (await Promise.all([alt.arrayBuffer(), a.clone().arrayBuffer()])).map(b => new Uint8Array(b));
    return x.length === y.length && x.every((b, j) => b === y[j]);
  }));
  if (gleich.every(Boolean)) return;
  await Promise.all(neue.map((a, i) => vorrat.put(DATEIEN[i], a)));
  for (const c of await self.clients.matchAll()) c.postMessage('neu');
}
self.addEventListener('message', e => { if (e.data === 'pruefe') e.waitUntil(pruefe().catch(() => {})); });
