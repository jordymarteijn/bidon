// Bidon offline: de app zelf altijd, kaarttegels alleen als je ze al hebt bekeken
const APP = 'bidon-app-2', TILES = 'bidon-tegels-1', MAX = 1500;
const LIB = ['https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(APP);
  await c.addAll(['./', 'en.html', 'manifest.json', 'icon-180.png', 'icon-192.png']);
  await c.addAll(LIB.map(u => new Request(u, { mode: 'cors' })));
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('bidon-') && k !== APP && k !== TILES) await caches.delete(k);
  await self.clients.claim();
})()));
const put = async (name, req, res) => { const c = await caches.open(name); await c.put(req, res); return c; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate' && u.origin === location.origin) {        // nieuwste versie, anders de bewaarde
    const key = u.pathname.endsWith('/en.html') ? 'en.html' : './';   // Engels en Nederlands apart
    e.respondWith((async () => {
      const net = fetch(r.url, { cache: 'no-cache' }).then(x => { if (x.ok) e.waitUntil(put(APP, key, x.clone())); return x; });
      net.catch(() => {});
      const old = await caches.match(key, { cacheName: APP });
      if (!old) return net;
      return Promise.race([net, new Promise(z => setTimeout(z, 4000))]).then(x => x || old.clone(), () => old.clone());
    })());
  } else if (u.hostname === 'tile.openstreetmap.org') {
    e.respondWith((async () => {
      const old = await caches.match(r.url, { cacheName: TILES });
      if (old && Date.now() - new Date(old.headers.get('date') || 0) < 6048e5) return old;
      try {
        const x = await fetch(r);
        if (x.ok) e.waitUntil(put(TILES, r.url, x.clone()).then(async c => { if (Math.random() < .03) { const k = await c.keys(); for (const o of k.slice(0, Math.max(0, k.length - MAX))) await c.delete(o); } }));
        return x;
      } catch (err) { if (old) return old; throw err; }
    })());
  } else if (LIB.includes(r.url) || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || (u.origin === location.origin && /\.(png|json)$/.test(u.pathname))) {
    e.respondWith((async () => (await caches.match(r.url, { cacheName: APP })) || fetch(r).then(x => { if (x.ok || x.type === 'opaque') e.waitUntil(put(APP, r.url, x.clone())); return x; }))());
  }
});
