// Offline-Unterstützung: App-Dateien werden auf dem Handy zwischengespeichert.
// Bei jeder Änderung an den App-Dateien die Versionsnummer erhöhen.
const CACHE = 'blutdruck-v7';
const FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Zuerst aus dem Netz (damit Updates ankommen), ohne Internet aus dem Zwischenspeicher.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Versionsabfrage aus den Einstellungen: immer direkt vom Server, nie zwischenspeichern
  if (url.searchParams.has('versionscheck')) return;
  // cache: 'no-cache' fragt beim Server nach, ob es eine neuere Version gibt (statt alte Browser-Kopie zu nehmen)
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache' })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
