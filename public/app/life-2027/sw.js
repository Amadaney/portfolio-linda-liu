// Hecho por vite.config.ts en cada build. No editar.
const CACHE = 'life2027-mxuxu646'
const ARCHIVOS = ["./","index.html","manifest.webmanifest","icono.svg","icono-180.png","icono-192.png","icono-512.png","assets/index-BovR67F1.js","assets/browser-Cuj3mL1S.js","assets/index-BD0bQ20x.css"]
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('life2027-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()),
))
self.addEventListener('fetch', e => {
  const r = e.request
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return
  // La página: siempre la más nueva si hay internet; la guardada si no
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      const copia = res.clone()
      caches.open(CACHE).then(c => c.put('./', copia))
      return res
    }).catch(() => caches.match('./')))
    return
  }
  e.respondWith(caches.match(r).then(x => x || fetch(r)))
})
