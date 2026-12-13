/* Paperplane Mail. SPDX-License-Identifier: AGPL-3.0-or-later */
// Makes the app installable and quick to open. It keeps only the app's own
// page, script, styles and pictures. Mail and anything under /api/ is never
// stored: it always comes from the server.
const VERSION = '{{V}}';
const CACHE = 'app-' + VERSION;
const SHELL = ['/', 'style.css?v=' + VERSION, 'app.js?v=' + VERSION];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // The page itself: fresh from the server when online, the kept copy when not.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.pathname === '/') caches.open(CACHE).then((c) => c.put('/', res.clone()));
          return res;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  // Scripts, styles, logo and backgrounds: kept after first use.
  if (url.searchParams.has('v') || url.pathname.startsWith('/walls/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
            return res;
          })
      )
    );
  }
});
