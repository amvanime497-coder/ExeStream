/* Service worker: aplikasi bisa dibuka lagi walau koneksi putus.
   Jadwal dari blog (lintas domain) TIDAK disimpan, jadi selalu terbaru. */
const CACHE = 'excreationsstream-v25';
const SHELL = ['./','index.html','style.css','data.js','fixtures.js','jadwal-extra.js','logos.js','app.js','match.js','onboarding.js','manifest.webmanifest','icon-192.png','icon-512.png','maskable-512.png','icon-96.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;   // data skor tidak disimpan
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
