/* Al Warsha app-shell service worker.
   Version comes from the registration URL (?v=...), so a new deploy makes a new cache
   and old caches are deleted on activate. Navigation is network-first (fresh HTML wins
   when online); assets are cache-first. version.json and the Supabase API are never cached. */
const V = new URL(self.location.href).searchParams.get('v') || 'v1';
const CACHE = 'warshty-' + V;
const MIRROR = 'https://warshty-app-eg.github.io';
const SHELL = [
  './app.html', './r.html', './index.html',
  './styles.css', './fonts.css',
  './fonts/cairo-93eb7989.woff2', './fonts/cairo-39475a8b.woff2', './fonts/cairo-e0637723.woff2',
  './config.js',
  './js/api.js', './js/auth.js', './js/views1.js', './js/views2.js',
  './js/admin.js', './js/main.js', './js/accounting.js', './js/sales.js', './js/i18n.js', './js/public.js',
  './manifest.json', './icon-192.png', './icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('warshty-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function netFirst(req, timeoutMs) {
  const cache = await caches.open(CACHE);
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs || 8000);
    const res = await fetch(req, { signal: ctrl.signal });
    clearTimeout(t);
    if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // Supabase / CDN: untouched
  if (url.pathname.endsWith('/version.json')) return;        // cache-busting must stay live
  if (req.mode === 'navigate') {
    e.respondWith(netFirst(req, 6000).catch(() => Response.redirect(MIRROR + url.pathname + url.search, 302)));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const any = await cache.match(req, { ignoreSearch: true });
      if (any) return any;
      throw err;
    }
  })());
});
