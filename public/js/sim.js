// /lernen/sim/<slug>#<modus>: Simulation aus public/sims/ in voller Breite einbetten, Modi als Chips
const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const FACH = { 'mawi-3': 'mw3', tm: 'tm', 'mathe-3': 'm3', 'methoden-mawi': 'me', 'mawi-5': 'mw5' };

async function start() {
  const slug = location.pathname.split('/').pop();
  const [reg, karten, me] = await Promise.all([
    fetch('/data/sims.json', { credentials: 'same-origin' }).then((r) => r.json()),
    fetch('/data/sim-karten.json', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    fetch('/api/me', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ]);
  const s = reg.simulations.find((x) => x.slug === slug);
  const fehler = (t) => { $('sim-fehler').textContent = t; $('sim-fehler').hidden = false; $('sim-rahmen').hidden = true; };
  if (!s) return fehler('Diese Simulation gibt es nicht.');
  const kurs = reg.kursKuerzel[s.course];
  // Zurück zu dem Fach, von dem man kam (?von=tm), sonst zum Hauptfach der Simulation
  const vonParam = new URLSearchParams(location.search).get('von');
  const kursVon = Object.keys(FACH).find((k) => FACH[k] === vonParam && (k === s.course || (s.alsoIn || []).includes(k)));
  const fach = FACH[kursVon || s.course];
  document.title = `${s.title} · Mawi Hub`;
  $('sim-titel').textContent = s.title;
  $('sim-refs').textContent = s.refs;
  $('sim-zurueck').href = `/lernen#${fach}-sims`;
  $('sim-zurueck').textContent = `← ${reg.courses[kursVon || s.course]}`;
  if (Array.isArray(me?.kurse) && !me.kurse.includes(kurs)) return fehler('Diese Simulation gehört zu einem Kurs, den du nicht belegst.');
  if (s.geplant) return fehler('Diese Simulation kommt noch.');
  // „Passende Karteikarten“: Karten, deren Knopf „In Simulation öffnen“ hierher führt
  const DECK_KUERZEL = { mw3: 'MW3', am: '3D' };
  const passend = Object.entries(DECK_KUERZEL).map(([deck, kz]) => ({ deck, kz, n: Object.values(karten[deck] || {}).filter((z) => z.split('#')[0] === slug).length }))
    .find((x) => x.n && (!Array.isArray(me?.kurse) || me.kurse.includes(x.kz)));
  if (passend) {
    $('sim-karten').href = `/lernen?sim=${encodeURIComponent(slug)}#${passend.deck}-karten`;
    $('sim-karten').textContent = `🗂 ${passend.n} ${passend.n === 1 ? 'Karteikarte' : 'Karteikarten'}`;
    $('sim-karten').hidden = false;
  }
  const merken = (m) => {
    try {
      const alt = JSON.parse(localStorage.getItem('mawi-sim-zuletzt') || '[]').filter((e) => e.s !== slug);
      localStorage.setItem('mawi-sim-zuletzt', JSON.stringify([{ s: slug, m, t: Date.now() }, ...alt].slice(0, 8)));
    } catch {}
  };

  const modi = s.modes || [];
  const setze = (modus, neuLaden = true) => {
    const m = modi.find((x) => x.id === modus) ? modus : '';
    document.querySelectorAll('#sim-modi .chip').forEach((c) => c.classList.toggle('on', c.dataset.modus === m));
    history.replaceState(null, '', location.pathname + location.search + (m ? `#${m}` : ''));
    $('sim-neu').href = s.file + (m ? `#${m}` : '');
    merken(m);
    if (neuLaden) {
      const rahmen = $('sim-rahmen');
      // gleiches Dokument: nur den Hash wechseln, sonst laden
      try {
        if (rahmen.contentWindow?.location.pathname === s.file) { rahmen.contentWindow.location.hash = m; return; }
      } catch {}
      rahmen.src = s.file + (m ? `#${m}` : '');
    }
  };
  $('sim-modi').innerHTML = modi.map((m) => `<button type="button" class="chip" role="tab" data-modus="${esc(m.id)}" title="${esc(m.ref || '')}">${esc(m.name)}</button>`).join('');
  $('sim-modi').onclick = (e) => { const c = e.target.closest('[data-modus]'); if (c) setze(c.dataset.modus); };
  // Wechselt man den Modus in der Simulation selbst, Chips und Adresse mitziehen
  $('sim-rahmen').addEventListener('load', () => {
    try {
      const w = $('sim-rahmen').contentWindow;
      w.addEventListener('hashchange', () => setze(w.location.hash.slice(1), false));
      // „← Lernen“ der Simulation im Hauptfenster öffnen (sonst lädt die Seite im Rahmen)
      const zurueck = () => w.document.querySelectorAll('a.back, a[href^="/lernen"]').forEach((a) => { a.target = '_top'; a.href = $('sim-zurueck').href; });
      zurueck();
      new w.MutationObserver(zurueck).observe(w.document.body, { childList: true, subtree: true });
    } catch {}
  });
  setze(location.hash.slice(1) || modi[0]?.id || '');
}
start();
