const SHELL = `mes-objets-${"0.1.0-mxzcqxft"}`;
const HEAVY = 'mes-objets-lecture-1';

self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(["./","styles.css","manifest.webmanifest","icon-192.png","fonts/gabarito.woff2","fonts/hanken-grotesk.woff2","fonts/spline-sans-mono.woff2","app.js","part-5XOV37HE.js","part-C6WUPUNN.js","part-QPZIOLL6.js","part-HH47U2PH.js"])).then(() => self.skipWaiting())));
// GitHub Pages sert d'autres sites sur la même adresse : on ne touche qu'à nos propres caches.
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mes-objets-') && k !== SHELL && k !== HEAVY).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(url.pathname.includes('/ocr/') ? cacheFirst(e.request) : networkFirst(e.request));
});
async function cacheFirst(req) {
  const cache = await caches.open(HEAVY);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(req, res.clone());
  return res;
}
async function networkFirst(req) {
  const cache = await caches.open(SHELL);
  try {
    const res = await fetch(req);
    if (res.ok) await cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' && await cache.match('./'));
    if (hit) return hit;
    throw err;
  }
}
