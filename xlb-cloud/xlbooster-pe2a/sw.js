const CACHE_NAME = 'xlb-cloud-v60';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(function(ch) {
    return ch.addAll(ASSETS).catch(function() {});
  }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(ks) {
    return Promise.all(ks.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) {
      return caches.delete(k);
    }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  var u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function(res) {
    if (res && res.status === 200) {
      var cp = res.clone();
      caches.open(CACHE_NAME).then(function(ch) { ch.put(e.request, cp); });
    }
    return res;
  }).catch(function() {
    return caches.match(e.request).then(function(m) {
      return m || caches.match('./index.html');
    });
  }));
});