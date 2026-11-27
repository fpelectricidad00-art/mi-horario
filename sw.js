// Guarda la app en el móvil para que funcione sin internet.
// Al publicar cambios, sube el número de VERSION para que el móvil descargue la nueva.
const VERSION = 'mi-horario-v5';
const ARCHIVOS = [
  './', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'lib/tesseract.min.js', 'lib/worker.min.js',
  'lib/tesseract-core-simd-lstm.wasm.js', 'lib/tesseract-core-lstm.wasm.js',
  'lib/eng.traineddata.gz', 'lib/pdf.min.js', 'lib/pdf.worker.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;
  // La página: primero intenta la versión nueva; sin conexión usa la guardada
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copia)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  // Librerías e iconos: siempre desde el móvil
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
