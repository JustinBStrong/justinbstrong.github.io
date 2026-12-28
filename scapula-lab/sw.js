// Scoped to /scapula-lab/ so it caches the 3D viewer & visited exercises on-device
// without interfering with /workout/sw.js or forcing the 23 MB anatomy.glb download upfront.
const CACHE = 'scapula-lab-v1';
const CORE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './viewer.js',
  './lessons.js',
  './vendor/three.module.js',
  './vendor/three.core.js',
  './vendor/OrbitControls.js',
  './vendor/GLTFLoader.js',
  './utils/BufferGeometryUtils.js',
  './assets/DM.ttf',
  './assets/geometry.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('scapula-lab-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const updateCache = async (key) => {
    const res = await fetch(event.request);
    if (res.ok) {
      const c = await caches.open(CACHE);
      await c.put(key, res.clone());
    }
    return res;
  };

  // Serve index.html from cache regardless of query string (?embed=1&ex=plus)
  if (event.request.mode === 'navigate') {
    const key = new URL('./index.html', self.location.href).href;
    const refresh = updateCache(key);
    event.waitUntil(refresh.catch(() => undefined));
    event.respondWith(caches.match(key).then((hit) => hit || refresh));
    return;
  }

  // Cache-first with background refresh for scripts, CSS, JSON exercises, and GLB (once requested)
  event.respondWith(
    caches.match(event.request).then((hit) => {
      const refresh = updateCache(event.request);
      if (hit) {
        event.waitUntil(refresh.catch(() => undefined));
        return hit;
      }
      return refresh;
    })
  );
});
