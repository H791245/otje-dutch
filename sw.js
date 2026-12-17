// Network first, so updates arrive as soon as you are online; the cache is the offline fallback.
// Bump CACHE and VERSION (app.js) when releasing.
const CACHE = "otje-7";
const FILES = ["./", "index.html", "style.css", "app.js", "data-a1.js", "data-a2.js", "data-book.js", "data-verbs.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith("otje-") && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const fresh = fetch(req.url, { cache: "no-cache" }).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    const saved = await cache.match(req);
    if (!saved) return fresh;
    // on a slow or dead connection, don't keep the app waiting
    const slow = new Promise(done => setTimeout(done, 3000, saved));
    return Promise.race([fresh.then(res => res.ok ? res : saved, () => saved), slow]);
  }));
});
