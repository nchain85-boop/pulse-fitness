// Pulse service worker: caches the app shell so it opens offline.
const CACHE = 'pulse-v6';
// Keep the ?v= numbers in step with the tags in index.html, and bump CACHE when they change.
const V = '?v=13';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './css/app.css' + V, ...['foods', 'core', 'plan', 'ux', 'views', 'progress', 'tools', 'features', 'fx', 'app'].map(n => './js/' + n + '.js' + V)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && /^pulse-v\d+$/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first for the page (so updates arrive), cache first for everything else.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    // Google Fonts' stylesheet comes back opaque (no-cors), so allow that too or offline starts lose the fonts.
    if ((r.ok && new URL(req.url).origin === location.origin) || ((r.ok || r.type === 'opaque') && req.url.includes('fonts.g'))) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  })));
});
