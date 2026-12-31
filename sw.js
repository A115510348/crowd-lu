/* 僅管理本專案範圍內的資源，避免影響同網域的舊網站。 */
const scope = new URL(self.registration.scope);
const prefix = 'crowd-lu-archive:' + scope.pathname + ':';
const CACHE_NAME = prefix + 'v12-sunshine';
const PRECACHE = [
  './', './index.html', './manifest.webmanifest', './styles.css',
  './data.js', './storage.js', './app.js',
  './favicon.svg', './apple-touch-icon.png',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './record-heartbreakfast.png',
  './record-healism.jpg',
  './record-engraved.png',
  './record-fraction.png',
  './record-he-r.png',
  './record-what-a-folk.png',
  './record-morning-beauty.png',
  './record-life-100.png',
  './record-adult-live.jpg',
  './sunny-live.webp', './album-breakfast.jpg',
  './album-life100.jpg', './album-folk.jpg',
  './album-guitar.jpg', './album-tainan.jpg',
  './album-cinema.jpg', './album-healism.jpg',
  './fuji-spring.jpg', './fuji-summer.jpg',
  './fuji-autumn.jpg', './fuji-winter.jpg',
  './spot-tainan.jpg', './spot-tamsui.jpg',
  './tour-pagoda.jpg', './tour-kawaguchiko.jpg'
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
