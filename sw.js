/* 僅管理本專案範圍內的資源，避免影響同網域的舊網站。 */
const scope = new URL(self.registration.scope);
const prefix = 'crowd-lu-archive:' + scope.pathname + ':';
const CACHE_NAME = prefix + 'v8';
const PRECACHE = [
  './', './index.html', './manifest.webmanifest', './css/styles.css',
  './js/data.js', './js/storage.js', './js/app.js',
  './assets/icons/favicon.svg', './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png', './assets/icons/icon-maskable-512.png',
  './assets/images/record-heartbreakfast.png',
  './assets/images/record-healism.jpg',
  './assets/images/record-engraved.png',
  './assets/images/record-fraction.png',
  './assets/images/record-he-r.png',
  './assets/images/record-what-a-folk.png',
  './assets/images/record-morning-beauty.png',
  './assets/images/record-life-100.png',
  './assets/images/record-adult-live.jpg',
  './assets/images/coast.png', './assets/images/album-breakfast.jpg',
  './assets/images/album-life100.jpg', './assets/images/album-folk.jpg',
  './assets/images/album-guitar.jpg', './assets/images/album-tainan.jpg',
  './assets/images/album-cinema.jpg', './assets/images/album-healism.jpg',
  './assets/images/fuji-spring.jpg', './assets/images/fuji-summer.jpg',
  './assets/images/fuji-autumn.jpg', './assets/images/fuji-winter.jpg',
  './assets/images/spot-tainan.jpg', './assets/images/spot-tamsui.jpg',
  './assets/images/tour-pagoda.jpg', './assets/images/tour-kawaguchiko.jpg'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // 新版本的 JS/CSS/HTML 使用網路優先，離線才回退已驗證的快取。
    try {
      const res = await fetch(req);
      if (res.ok) {
        await cache.put(req, res.clone());
        return res;
      }
      const cached = await cache.match(req, {ignoreSearch:true});
      return cached || res;
    } catch {
      const cached = await cache.match(req, {ignoreSearch:true});
      if (cached) return cached;
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
