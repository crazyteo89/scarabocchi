// Cache completa: l'app funziona anche offline
const CACHE = 'scarabocchi-v15';
const FILE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/stile.css',
  'js/app.js',
  'js/archivio.js',
  'js/contorni.js',
  'js/gioco.js',
  'js/lettere.js',
  'js/ricalco.js',
  'js/riempi.js',
  'js/suoni.js',
  'js/timbri.js',
  'icone/icona-180.png',
  'icone/icona-192.png',
  'icone/icona-512.png',
  'icone/icona-maskable-512.png',
];

self.addEventListener('install', (e) => {
  // reload: file presi dal server, non dalla cache del browser già vecchia
  const nuovi = FILE.map((f) => new Request(f, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(nuovi)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((chiavi) => Promise.all(chiavi.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((trovato) => trovato || fetch(e.request).then((r) => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
      }
      return r;
    })),
  );
});
