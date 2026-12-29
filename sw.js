// Service worker simples: sempre tenta a rede primeiro; só usa a cópia salva se estiver offline.
// Nunca guarda chamadas ao Apps Script (dados e login sempre ao vivo).
var NOME = 'portal-apoio-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== NOME; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) { var c = res.clone(); caches.open(NOME).then(function (ca) { ca.put(req, c); }); }
    return res;
  }).catch(function () { return caches.match(req); }));
});
