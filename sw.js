// Network first for same-origin GET requests: online players get the newest deploy, offline players get the last good copy.
// js/vendor/ and css/fonts/ never change for a given version, so they are served cache first.
const VERSION = 'v1';
const CACHE = 'veyra-' + VERSION;
const IMMUTABLE = /\/(js\/vendor\/|css\/fonts\/)/;
const NO_HTTP_CACHE = /\.(js|css|html)$/;
const MONITOR_CONFIG = /\/(?:telemetry|speed-insights)-config\.json$/;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || MONITOR_CONFIG.test(url.pathname)) return;
  e.respondWith(IMMUTABLE.test(url.pathname) ? cacheFirst(e.request) : networkFirst(e.request, url));
});

// The page sends the files it loaded before this worker took control, so offline play works after a single visit
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.keep)) return;
  e.waitUntil(caches.open(CACHE).then((cache) => Promise.all(e.data.keep.map(async (u) => {
    const url = new URL(u, self.location.href);
    if (url.origin === self.location.origin && !MONITOR_CONFIG.test(url.pathname) && !(await cache.match(url.href))) await cache.add(url.href).catch(() => {});
  }))));
});

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.status === 200 && res.type === 'basic') cache.put(req, res.clone());
  return res;
}

async function networkFirst(req, url) {
  const cache = await caches.open(CACHE);
  const nav = req.mode === 'navigate';
  const noCache = nav || NO_HTTP_CACHE.test(url.pathname);
  try {
    const res = await fetch(nav ? url.href : req, noCache ? { cache: 'no-cache' } : undefined);
    if (res.status === 200 && res.type === 'basic') cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req) || (nav && (await cache.match('./') || await cache.match('index.html')));
    if (hit) return hit;
    throw err;
  }
}
