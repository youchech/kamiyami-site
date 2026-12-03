/* Offline support: pages come from the network first, pictures and code from the cache first. */
var V = "ky-4";
var CORE = ["/", "/games/", "/stickers/", "/style.css?v=4", "/js/kit.js?v=4", "/js/home.js?v=4", "/js/videos.js?v=4", "/fonts/fredoka.woff2", "/fonts/nunito.woff2", "/img/logo.webp", "/img/badge-88.webp"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(V).then(function (k) { k.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match("/games/"); }); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(V).then(function (k) { k.put(e.request, c); }); } return r; });
  }));
});
