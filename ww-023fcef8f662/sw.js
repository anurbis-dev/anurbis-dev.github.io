// Service worker of the game on its own page (see .github/workflows/beta.yml). With it Chrome offers to install the game by itself, and the installed game starts without a network.
// The network always comes first, so an update of the game is never held back by the cache; only the engine, whose address names its version, is taken from the cache.
const CACHE = 'wheelers-1', ENGINE = /\/three@[\d.]+\//;
const load = async (req, key) => { const r = await fetch(req); if (r.status === 200) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {}); } return r; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('wheelers-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request, engine = ENGINE.test(req.url); if (req.method !== 'GET' || !engine && new URL(req.url).origin !== location.origin) return;
  const key = req.mode === 'navigate' ? './' : req.url, kept = () => caches.match(key);
  e.respondWith(engine ? kept().then(r => r || load(req, key)) : load(req, key).catch(async err => { const r = await kept(); if (r) return r; throw err; }));
});
