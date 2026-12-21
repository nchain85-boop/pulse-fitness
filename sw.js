// Pulse service worker: caches the app shell so it opens offline.
const CACHE = 'pulse-v12';
// Keep the ?v= numbers in step with the tags in index.html, and bump CACHE when they change.
const V = '?v=19';
const FONTS = ['outfit-latin-500', 'outfit-latin-600', 'outfit-latin-700', 'outfit-latin-800', 'inter-latin-400', 'inter-latin-500', 'inter-latin-600'].map(n => './fonts/' + n + '-normal.woff2');
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', ...FONTS,
  './css/app.css' + V, ...['family', 'foods', 'core', 'plan', 'ux', 'views', 'progress', 'tools', 'features', 'fx', 'app'].map(n => './js/' + n + '.js' + V)];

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
    if (r.ok && new URL(req.url).origin === location.origin) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  })));
});
