// Guarda o app no aparelho para abrir sem internet.
// Ao publicar uma versão nova, troque o número em CACHE (ex.: v2).
var CACHE = 'meucaixa-v11';
var ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192-v2.png', 'icon-512-v2.png', 'icon-maskable-512-v2.png', 'apple-touch-icon-v2.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(nomes.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Tenta a internet primeiro (para pegar atualizações) e usa o cache se estiver offline.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (resp) {
      var copia = resp.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
      return resp;
    }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); })
  );
});

// Ao tocar na notificação, abre ou volta para o app.
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(function (l) { return l.length ? l[0].focus() : clients.openWindow('./'); }));
});
