// 页面走网络优先：新版本上线能马上看到，离线时退回缓存。
// 图片、脚本和样式走缓存优先，同时在后台更新：第二次打开、切换场景都更快。
const CACHE = 'waimaiyuan-manhua-v6';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const network = fetch(req);
  // 只缓存成功的同源响应，404 或报错页不进缓存。
  e.waitUntil(network.then((r) => {
    if (!r.ok || r.type !== 'basic') return;
    const copy = r.clone();
    return caches.open(CACHE).then((c) => c.put(req, copy));
  }).catch(() => {}));
  if (req.mode === 'navigate') {
    e.respondWith(network.catch(() => caches.match(req).then((hit) => hit || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || network));
});
