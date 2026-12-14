// Offline-Unterstützung: App-Dateien werden auf dem Handy zwischengespeichert.
// Bei jeder Änderung an den App-Dateien die Versionsnummer erhöhen.
const CACHE = 'blutdruck-v26';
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
  // Schlägt das Vorladen fehl, trotzdem installieren: Die Dateien kommen dann beim Öffnen aus dem Netz.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const old = keys.filter((k) => k !== CACHE);
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
    // Ein Update ersetzt eine ältere Version: offene Fenster einmal neu laden. So kommt auch eine
    // Seite, die unter der alten Version leer geblieben ist, von selbst wieder.
    if (old.length) {
      const wins = await self.clients.matchAll({ type: 'window' });
      wins.forEach((w) => { try { w.navigate(w.url).catch(() => {}); } catch (err) { /* egal */ } });
    }
  })());
});

// Safari lehnt Seiten ab, die der Service Worker nach einer Weiterleitung ausliefert
// (z. B. Adresse ohne Schrägstrich am Ende). Solche Antworten deshalb neu verpacken.
async function clean(res) {
  if (!res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

// Notfallseite, falls weder Netz noch Zwischenspeicher etwas liefern: nie eine leere Seite.
function notfall() {
  const html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<body style="font:19px -apple-system,system-ui,sans-serif;background:#F7F5F0;color:#1F2328;padding:60px 22px">'
    + '<h1 style="font-size:28px">Blutdruck-Tagebuch</h1><p>Die App konnte gerade nicht geladen werden. Bitte Internet prüfen und neu laden. Die Messwerte bleiben erhalten.</p>'
    + '<button onclick="location.reload()" style="font:inherit;font-weight:700;width:100%;min-height:60px;border:none;border-radius:16px;background:#1D4E89;color:#fff">Neu laden</button></body>';
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

// Zuerst aus dem Netz (damit Updates ankommen), ohne Internet aus dem Zwischenspeicher.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Versionsabfrage aus den Einstellungen: immer direkt vom Server, nie zwischenspeichern
  if (url.searchParams.has('versionscheck')) return;
  const isPage = req.mode === 'navigate';
  e.respondWith((async () => {
    try {
      // cache: 'no-cache' fragt beim Server nach, ob es eine neuere Version gibt
      const res = await clean(await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }));
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(isPage ? './' : req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const hit = await caches.match(isPage ? './' : req, { ignoreSearch: true })
        || (isPage ? await caches.match('./index.html') : undefined);
      if (hit) return hit;
      if (isPage) return notfall();
      return Response.error();
    }
  })());
});
