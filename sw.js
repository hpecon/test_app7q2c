/* Sparar appen i telefonen så att den fungerar utan nät. Hämtar alltid den senaste versionen när nätet finns. */
var CACHE = "lisas-ar-202611301346";
var FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "js/ch-budget.js",
  "js/ch-ic.js",
  "js/ch-inkomst.js",
  "js/ch-optimum.js",
  "js/ch-pengar.js",
  "js/ch-rantan.js",
  "js/core.js",
  "js/econ.js",
  "js/tid-common.js",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var same = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (same && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || (same ? caches.match("index.html") : Response.error()); });
    })
  );
});
