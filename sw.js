// Тримає сторінку для роботи без інтернету: спершу мережа (нова версія), не відповіла за 4 с — збережена копія.
const C = 'plan-test-1', F = ['./', 'app.webmanifest', 'icon-180.png', 'icon-512.png'], HOME = new URL('./', location).pathname;
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('plan-test-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), nav = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/ping.txt') || nav && u.pathname !== HOME && u.pathname !== HOME + 'index.html') return;
  const key = nav ? './' : e.request;
  const net = fetch(e.request).then(async r => { if (r.ok) { const k = r.clone(), c = await caches.open(C); await c.put(key, k).catch(() => {}); } return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.match(key, { ignoreSearch: true }).then(old => old ? Promise.race([net.then(r => r.status >= 500 ? Promise.reject() : r), new Promise((_, no) => setTimeout(no, 4000))]).catch(() => old) : net));
});
