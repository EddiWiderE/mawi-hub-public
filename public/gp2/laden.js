// Lädt ein GP-II-Quiz: Fortschritt zuerst vom Konto holen (/api/lernen), dann Inhalt + Engine unverändert starten.
// Die Engine speichert in localStorage ('gp2_tracker_<id>'); jede Speicherung wird ans Konto gespiegelt.
(async () => {
  const skript = document.currentScript || document.querySelector('script[data-quiz]');
  const id = skript.dataset.quiz;
  const KEY = 'gp2_tracker_' + skript.dataset.schluessel;
  const status = document.getElementById('gp2-status');
  const zeit = (roh) => { try { return Date.parse(JSON.parse(roh).last) || 0; } catch { return 0; } };
  const zeige = (t) => { if (status) status.textContent = t; };

  // 1. Stand vom Konto übernehmen, wenn er neuer ist als der auf diesem Gerät
  let konto = null;
  try {
    const r = await fetch('/api/lernen', { credentials: 'same-origin' });
    if (r.status === 401) { location.href = '/login?next=' + encodeURIComponent(location.pathname); return; }
    konto = r.ok ? await r.json() : null;
  } catch {}
  const server = konto?.fortschritt?.quiz?.[KEY];
  const lokal = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
  if (server?.d && server.t > zeit(lokal)) { try { localStorage.setItem(KEY, server.d); } catch {} }
  zeige(konto?.gespeichert ? '✓ im Konto gespeichert' : 'nur auf diesem Gerät gespeichert');

  // 2. Speicherungen der Engine ans Konto spiegeln
  let timer = null;
  const senden = (keepalive = false) => {
    clearTimeout(timer);
    let d = null;
    try { d = localStorage.getItem(KEY); } catch {}
    if (!d || !konto?.gespeichert) return;
    fetch('/api/lernen', { method: 'PUT', credentials: 'same-origin', keepalive, body: JSON.stringify({ quiz: { [KEY]: { d, t: zeit(d) || Date.now() } } }) })
      .then((r) => zeige(r.ok ? '✓ im Konto gespeichert' : 'nur auf diesem Gerät gespeichert'))
      .catch(() => zeige('nur auf diesem Gerät gespeichert'));
  };
  const original = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    original.call(this, k, v);
    if (this === window.localStorage && k === KEY) { zeige('speichert …'); clearTimeout(timer); timer = setTimeout(senden, 1500); }
  };
  addEventListener('pagehide', () => timer && senden(true));
  // Gerätestand, der neuer ist als der im Konto, gleich hochladen
  if (lokal && zeit(lokal) > (server?.t || 0)) senden();

  // 3. Inhalt und Engine in fester Reihenfolge laden
  for (const src of [`/gp2/${id}.inhalt.js`, '/gp2/engine.js']) {
    await new Promise((ok, fehler) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = ok;
      s.onerror = fehler;
      document.body.appendChild(s);
    });
  }
})();
