/* Offline copy of the library. Fresh from the network when possible, saved copy otherwise. */
const CACHE = "tfg-library-v2";

self.addEventListener("install", e => { self.skipWaiting(); });

self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("tfg-library-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || req.cache === "no-store" || url.origin !== location.origin || url.pathname.startsWith("/cdn-cgi/")) return;
  const fresh = fetch(req).then(async res => {
    // Save redirected pages under both addresses, as a plain copy: a response
    // marked "redirected" can't answer a page load.
    const to = res.redirected ? res.url : null;
    if (to) res = new Response(res.body, {status: res.status, headers: res.headers});
    if (res.ok) {
      const cache = await caches.open(CACHE);
      if (to) await cache.put(to, res.clone());
      await cache.put(req, res.clone());
    }
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.match(req, {ignoreSearch: true});
    if (!saved) return fresh;
    const slow = new Promise(done => setTimeout(() => done(saved), 3000));
    // A redirect on a page load may be the sign-in screen: let the browser follow it.
    const use = r => r.ok || r.type === "opaqueredirect" ? r : saved;
    return Promise.race([fresh.then(use, () => saved), slow]);
  })());
});
