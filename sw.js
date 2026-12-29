// Saves the page on the phone so it opens with no signal.
// Network first, so a safety fix always reaches people who are online.
const CACHE = 'believe-me-1229021542';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'rules.js', 'shapes.js', 'ask.js', 'profile.js', 'cpr.js', 'guides.js', 'lang.js', 'glow.js', 'motion.js', 'opening.js', 'more.js', 'manifest.webmanifest',
  'fonts/inter.woff2', 'icons/icon.svg', 'icons/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('believe-me-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const fromNetwork = (request) => new Promise((resolve, reject) => {
  const slow = setTimeout(() => reject(new Error('slow')), 2000);
  fetch(request, { cache: 'no-cache' }).then((res) => {
    clearTimeout(slow);
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(request, copy));
    }
    resolve(res);
  }, reject);
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fromNetwork(e.request).catch(async () =>
    (await caches.match(e.request)) || (await caches.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});
