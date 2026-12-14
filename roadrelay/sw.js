const CACHE = 'roadrelay-v1';
const FILES = ['./', 'index.html', 'style.css', 'logic.js', 'text.js', 'app.js', 'hospitals.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// Network first so updates arrive; cached copy when there is no signal.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
