/* Cache hors-ligne : le site s'affiche même avec une connexion faible ou coupée.
   Changez VERSION à chaque mise à jour importante. */
const VERSION = "mboa-balls-vmx0boddg";
const FICHIERS = ["./", "basket.html","contact.html","football.html","futsal.html","golf.html","handball.html","index.html","panier.html","rugby.html","suivi.html","tennis.html","volley.html", "style.css?v=mx0boddg", "config.js?v=mx0boddg", "app.js?v=mx0boddg"];
const DELAI = 4000; // au-delà de 4 s sans réponse du réseau, on affiche la copie en cache

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("mboa-balls-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith("http")) return;
  const url = new URL(req.url);
  // Polices Google : copie en cache d'abord (elles ne changent jamais)
  if (url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.open(VERSION).then(c => c.match(req).then(r => r || fetch(req).then(n => { c.put(req, n.clone()); return n; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // Site : réseau d'abord (toujours à jour), copie en cache si le réseau est lent ou coupé
  e.respondWith(caches.open(VERSION).then(async c => {
    const reseau = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
    const enCache = await c.match(req, { ignoreSearch: true });
    if (!enCache) return reseau;
    const lent = new Promise(ok => setTimeout(() => ok(enCache), DELAI));
    return Promise.race([reseau.catch(() => enCache), lent]);
  }));
});
