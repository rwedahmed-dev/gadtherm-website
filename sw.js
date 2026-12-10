// GAD THERM service worker — makes the site installable as a PWA app
// and keeps the core shell + certificate photos available offline.
var CACHE = 'gadtherm-v2';
var CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './images/certificates/cert-1.jpg',
  './images/certificates/cert-2.jpg',
  './images/certificates/cert-3.jpg',
  './images/certificates/cert-4.jpg',
  './images/certificates/cert-5.jpg',
  './images/certificates/cert-6.jpg',
  './images/certificates/cert-7.jpg',
  './images/certificates/cert-8.jpg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  // Never cache API calls (ratings must always hit the live server when available)
  if (url.pathname.indexOf('api.php') !== -1) return;
  // Fonts/CDN: let the browser handle them normally
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
