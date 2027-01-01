/* Offline copy of the library. Fresh from the network when possible, saved copy otherwise. */
const CACHE = "tfg-library-v1";

self.addEventListener("install", e => { self.skipWaiting(); });

self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("tfg-library-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || req.cache === "no-store" || new URL(req.url).origin !== location.origin) return;
  const fresh = fetch(req).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(req, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.match(req, {ignoreSearch: true});
    if (!saved) return fresh;
    const slow = new Promise(done => setTimeout(() => done(saved), 3000));
    return Promise.race([fresh.then(r => r.ok ? r : saved, () => saved), slow]);
  })());
});
