/* Larder offline copy. Build c87aeadd6208. Pages: network first, so a deploy shows at once. */
const CACHE = 'larder-c87aeadd6208';
const FILES = ["./", "./index.html", "./offline.html", "./manifest.webmanifest", "./assets/larder.css", "./assets/larder.js", "./assets/pwa.js", "./assets/fonts.css", "./assets/fonts/archivo.woff2", "./assets/fonts/source-sans-3.woff2", "./img/stockpot.jpg", "./assets/sync.js", "./w/2026-11-30-v8n3/R12/", "./w/2026-11-30-v8n3/R17/", "./w/2026-11-30-v8n3/R19/", "./w/2026-11-30-v8n3/R20/", "./w/2026-11-30-v8n3/cookbook/", "./w/2026-11-30-v8n3/", "./w/2026-11-30-v8n3/menu/", "./w/2026-11-30-v8n3/shop/", "./w/2026-11-30-v8n3/sunday/", "./img/R12_corn-fed-roast-chicken.jpg", "./img/R17_chicken-mushroom-spinach-orzo.jpg", "./img/R19_pork-apple-red-cabbage-traybake.jpg", "./img/R20_baked-cod-butter-beans.jpg"];
const SYNC_ORIGIN = "https://larder-sync.andersonjosephwilliam.workers.dev";
self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return Promise.all(FILES.map(function (url) { return cache.add(url).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) { return key.indexOf('larder-') === 0 && key !== CACHE; })
      .map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  if (SYNC_ORIGIN && request.url.indexOf(SYNC_ORIGIN) === 0) return;
  if (new URL(request.url).origin !== self.location.origin) return;
  var page = request.mode === 'navigate' || (request.headers.get('accept') || '').indexOf('text/html') !== -1;
  if (page) {
    event.respondWith(fetch(request).then(function (response) {
      var copy = response.clone();
      caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
      return response;
    }).catch(function () {
      return caches.match(request, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('./offline.html');
      });
    }));
    return;
  }
  event.respondWith(caches.match(request).then(function (hit) {
    var network = fetch(request).then(function (response) {
      var copy = response.clone();
      caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
      return response;
    });
    return hit || network;
  }));
});
