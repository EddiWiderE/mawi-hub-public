// Service Worker: zeigt Push-Mitteilungen an und öffnet beim Antippen die passende Stelle.
// Offline: alles Angeschaute wird zwischengespeichert. Netz zuerst (immer der neueste Stand),
// bei Funkloch oder nach 4 s ohne Antwort die gespeicherte Fassung. Schriften und Bilder ändern sich nie → Speicher zuerst.
const CACHE = 'mawi-v1';
const NIE = /^\/(files\/|api\/(?!me$|daten$|lernen$))/; // große PDFs und Schreib-/Login-Aufrufe nicht speichern
const FEST = /^\/(fonts|img|js\/vendor)\//;

self.addEventListener('install', () => self.skipWaiting());
// Startseite und Lernen gleich mitspeichern (nur wenn angemeldet, d. h. ohne Umleitung zum Login)
async function vorwaermen() {
  const cache = await caches.open(CACHE);
  await Promise.all(['/', '/lernen'].map(async (pfad) => {
    if (await cache.match(pfad)) return;
    const r = await fetch(pfad).catch(() => null);
    if (speicherbar(r)) await cache.put(pfad, r);
  }));
}
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()).then(vorwaermen),
));

const speicherbar = (r) => r && r.ok && !r.redirected && r.type === 'basic';
async function netzZuerst(req) {
  const cache = await caches.open(CACHE);
  const netz = fetch(req).then((r) => { if (speicherbar(r)) cache.put(req, r.clone()); return r; });
  netz.catch(() => {}); // Fehler wird unten behandelt
  const zeit = new Promise((ok) => setTimeout(ok, 4000));
  try {
    const r = await Promise.race([netz, zeit.then(() => cache.match(req, { ignoreSearch: req.mode === 'navigate' }).then((c) => c || netz))]);
    return r;
  } catch {
    const c = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (c) return c;
    if (req.mode === 'navigate') return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font:16px system-ui;background:#050506;color:#eee;display:grid;place-items:center;min-height:90vh;text-align:center"><div><h1>Offline</h1><p>Diese Seite war auf diesem Gerät noch nicht geöffnet.<br>Karteikarten und schon besuchte Seiten gehen auch ohne Netz.</p><p><a style="color:#9cf" href="/lernen">Zu Lernen</a></p></div>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
    throw new Error('offline');
  }
}
async function speicherZuerst(req) {
  const cache = await caches.open(CACHE);
  const c = await cache.match(req);
  if (c) return c;
  const r = await fetch(req);
  if (speicherbar(r)) cache.put(req, r.clone());
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // Abmelden: gespeicherte Seiten und Daten dieses Kontos löschen
  if (url.pathname === '/api/logout' || url.pathname === '/login') { e.waitUntil(caches.delete(CACHE)); return; }
  if (NIE.test(url.pathname) || req.headers.has('range')) return;
  e.respondWith(FEST.test(url.pathname) ? speicherZuerst(req) : netzZuerst(req));
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { text: event.data?.text() };
  }
  event.waitUntil(
    self.registration.showNotification(data.titel || 'Mawi Hub', {
      body: data.text || '',
      icon: '/img/icon-192.png',
      badge: '/img/icon-192.png',
      data: { url: data.url || '/' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((tabs) => {
      for (const t of tabs) if (t.url.startsWith(self.location.origin)) return t.navigate(url).then((w) => w?.focus());
      return self.clients.openWindow(url);
    }),
  );
});
