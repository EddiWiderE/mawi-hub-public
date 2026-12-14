import { raeumeIn, raumSchluessel } from './raum.js';
import { buildCalendar, einzelEvent, singleCalendar, sicher, termineAm, raumAm, addDays, gp2Anpassen, fristEvents } from './ics.js';

const $ = (id) => document.getElementById(id);
const TZ = 'Europe/Berlin';
const TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr'];
const TAG_NR = { So: 0, Mo: 1, Di: 2, Mi: 3, Do: 4, Fr: 5, Sa: 6 };

// HTML-Escaping für alle Inhalte (News kommen von fremden Seiten).
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Raumangabe als Link zum Raumfinder (nur wenn ein TU-Raum erkannt wird)
const ortLink = (ort = '') => {
  const [r] = raeumeIn(ort);
  return r ? `<a class="ort-link" href="/raeume#${encodeURIComponent(raumSchluessel(r))}" title="Im Raumfinder zeigen">${esc(ort)}</a>` : esc(ort);
};
const safeUrl = (u = '') => (/^(https?:|\/)/.test(u) ? u : '#');
// Weiche Trennstellen an typischen Wortfugen, damit lange Kursnamen sauber umbrechen
const FUGEN = /(wissenschaft|praktikum|mechanik|dynamik|chemie|physik|technik|fertigung|klausuren|aufgaben|sammlung|lösungen|zusammenfassungen|vorlesung)/gi;
const trenn = (text = '') => esc(text).replace(/[A-Za-zÄÖÜäöüß]{12,}/g, (wort) => wort.replace(FUGEN, (m, _t, i) => (i > 2 ? '\u00AD' : '') + m));

const fmt = (d, opt) => new Intl.DateTimeFormat('de-DE', { timeZone: TZ, ...opt }).format(d);
const datum = (d) => fmt(d, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
const dateTile = (d) => `<div class="date-tile"><div class="d">${fmt(d, { day: '2-digit' })}</div><div class="m">${fmt(d, { month: 'short' })}</div></div>`;
const groesse = (b) => (b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' kB');
const lokal = (iso, zeit = '00:00') => new Date(`${iso}T${zeit}:00${offset(iso)}`);

// Sommer-/Winterzeit für Europe/Berlin
function offset(iso) {
  const d = new Date(iso + 'T12:00:00Z');
  const h = parseInt(fmt(d, { hour: '2-digit', hourCycle: 'h23' }), 10);
  return h === 14 ? '+02:00' : '+01:00';
}

function countdown(ziel) {
  const ms = ziel - Date.now();
  if (ms < 0) return 'vorbei';
  const tage = Math.floor(ms / 864e5);
  const std = Math.floor((ms % 864e5) / 36e5);
  return tage > 0 ? `in ${tage} T ${std} h` : `in ${std} h ${Math.floor((ms % 36e5) / 6e4)} min`;
}

async function json(path) {
  try {
    const r = await fetch(path, { credentials: 'same-origin' });
    if (r.status === 401) location.href = '/login?next=/';
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const demo = (data) => (data?._hinweis?.includes('BEISPIEL') ? `<p class="demo-note">⚠ ${esc(data._hinweis)}</p>` : '');

// ---------- Einstellungen (je Konto, Cache im Gerät) ----------
const AKZENTE = [
  { id: 'schwarzglanz', name: 'Schwarzglanz', a: '#e9e9ee', b: '#8e8e99', bg: '#050506' },
  { id: 'labor', name: 'Labor', a: '#5eead4', b: '#818cf8', bg: '#060a13' },
  { id: 'titan', name: 'Titan', a: '#7cb4ff', b: '#a78bfa', bg: '#05080f' },
  { id: 'kupfer', name: 'Kupfer', a: '#f6a55a', b: '#f472b6', bg: '#0a0706' },
  { id: 'smaragd', name: 'Smaragd', a: '#4ade9b', b: '#22d3ee', bg: '#040a08' },
  { id: 'plasma', name: 'Plasma', a: '#f07ae0', b: '#8b7cff', bg: '#08060c' },
  { id: 'glut', name: 'Glut', a: '#ff6b5a', b: '#ffb547', bg: '#0a0606' },
];
const STANDARD = { akzent: 'schwarzglanz', animation: true, schnee: true, schneeMenge: 'viel', kurse: null };
let einst = { ...STANDARD };
try { einst = { ...STANDARD, ...JSON.parse(localStorage.getItem('mawi-einstellungen') || '{}') }; } catch {}
// kurse = null → alle Kurse sichtbar; sonst Liste der Kürzel
// Feste Kursbelegung des Zugangs (aus /api/me); null = selbst wählbar (Eddi)
let festeKurse = null;
let gp2Plan = null;
let gp2Gruppe = null;
let verborgen = []; // Kurse, die nur andere haben (Biologie, Schwedisch)
const meineKurse = () => festeKurse ?? einst.kurse;
const sichtbar = (kurs) => { if (verborgen.includes(kurs)) return false; const liste = meineKurse(); return !liste || !kurs || liste.includes(kurs); };

function akzentAnwenden() {
  const a = AKZENTE.find((x) => x.id === einst.akzent) || AKZENTE[0];
  if (a.id === 'schwarzglanz') delete document.documentElement.dataset.akzent;
  else document.documentElement.dataset.akzent = a.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', a.bg);
}

let speichernTimer;
let kontoSpeicher = false;
function speichern(neu) {
  einst = { ...einst, ...neu };
  try { localStorage.setItem('mawi-einstellungen', JSON.stringify(einst)); } catch {}
  clearTimeout(speichernTimer);
  $('einst-status').textContent = 'speichert …';
  speichernTimer = setTimeout(async () => {
    const { klausurplan, baum, ...nurEinstellungen } = einst; // Klausurplan und Baumschmuck speichern Planer und Baum selbst (sonst überschriebe ein alter Stand den neuen)
    const r = await fetch('/api/settings', { method: 'PUT', credentials: 'same-origin', body: JSON.stringify(nurEinstellungen) }).catch(() => null);
    kontoSpeicher = !!r?.ok;
    $('einst-status').textContent = kontoSpeicher ? '✓ im Konto gespeichert' : '✓ auf diesem Gerät gespeichert';
  }, 400);
}

async function einstellungenLaden() {
  // kein json(): ein Fehler hier soll nicht zum Login umleiten, dann gilt eben der Geräte-Cache
  const r = await fetch('/api/settings', { credentials: 'same-origin' }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
  if (!r) return;
  if (r.nutzer) $('einst-name').textContent = `Angemeldet als ${r.nutzer}`;
  kontoSpeicher = !!r.gespeichert;
  $('einst-status').textContent = kontoSpeicher ? 'im Konto gespeichert' : 'nur auf diesem Gerät';
  if (r.einstellungen) {
    einst = { ...STANDARD, ...r.einstellungen };
    schnee?.setMenge?.(einst.schneeMenge);
    try { localStorage.setItem('mawi-einstellungen', JSON.stringify(einst)); } catch {}
  }
}

function einstellungsDialog(kursListe, onKurse) {
  const dlg = $('einstellungen');
  $('einst-akzente').innerHTML = AKZENTE.map((a) => `
    <button class="btn akzent" role="radio" data-akzent="${a.id}" aria-checked="${a.id === einst.akzent}">
      <span class="vorschau" style="background:linear-gradient(135deg, ${a.a}, ${a.b} 60%, ${a.bg})"></span>${a.name}
    </button>`).join('');
  $('einst-akzente').onclick = (e) => {
    const b = e.target.closest('[data-akzent]');
    if (!b) return;
    speichern({ akzent: b.dataset.akzent });
    akzentAnwenden();
    $('einst-akzente').querySelectorAll('[data-akzent]').forEach((x) => x.setAttribute('aria-checked', x === b));
  };
  const ani = $('einst-animation');
  ani.checked = einst.animation;
  ani.onchange = () => { speichern({ animation: ani.checked }); rad?.setAnimation(ani.checked); };
  const sch = $('einst-schnee');
  sch.checked = einst.schnee !== false;
  sch.onchange = () => { speichern({ schnee: sch.checked }); winter(); };

  kursListe = kursListe.filter((k) => !verborgen.includes(k.kuerzel));
  const alle = kursListe.map((k) => k.kuerzel);
  const kursZeilen = () => {
    $('einst-kurse-hinweis').textContent = festeKurse
      ? 'Deine Kurse sind fest hinterlegt. Andere Kurse siehst du nicht und bekommst dafür keine Mitteilungen – die Cloud bleibt für alle vollständig.'
      : 'Ausgeblendete Kurse verschwinden aus Stundenplan, Klausuren, Hausaufgaben, Nachrichten und Kalender-Export – und du bekommst dafür keine Mitteilungen mehr. Die Cloud bleibt für alle vollständig.';
    if (festeKurse) {
      $('einst-kurse').innerHTML = kursListe.filter((k) => festeKurse.includes(k.kuerzel)).map((k) => `
        <div class="einst-zeile"><span class="element" style="--c:${k.farbe}">${esc(k.kuerzel)}</span>
          <div class="text">${esc(k.name)}<small>${esc(k.kurz || '')}${k.kuerzel === 'Gp' && gp2Gruppe ? ` · Gruppe ${esc(gp2Gruppe)}` : ''}</small></div></div>`).join('');
      return;
    }
    $('einst-kurse').innerHTML = kursListe.map((k) => `
      <label class="einst-zeile"><span class="element" style="--c:${k.farbe}">${esc(k.kuerzel)}</span>
        <div class="text">${esc(k.name)}<small>${k.nurKlausur ? 'nur Klausur' : esc(k.kurz || '')}</small></div>
        <input type="checkbox" class="schalter" data-kurs="${esc(k.kuerzel)}" ${sichtbar(k.kuerzel) ? 'checked' : ''}></label>`).join('');
  };
  $('einst-kurse').onchange = () => {
    if (festeKurse) return;
    const an = [...$('einst-kurse').querySelectorAll('[data-kurs]')].filter((x) => x.checked).map((x) => x.dataset.kurs);
    speichern({ kurse: an.length === alle.length ? null : an });
    onKurse();
  };
  kursZeilen();
  $('einst-btn').onclick = () => { kursZeilen(); rad?.pausieren(true); dlg.showModal(); };
  dlg.onclose = () => rad?.pausieren(false);
  if (location.hash === '#einstellungen' && !dlg.open) {
    history.replaceState(null, '', location.pathname);
    $('einst-btn').click();
  }
  $('einst-zu').onclick = () => dlg.close();
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
}

// ---------- Hero ----------
// Design umschalten: 'werkstoffe' (Werkstoff-Rad) oder 'kristall' (früheres Kristallgitter)
const HERO_DESIGN = 'werkstoffe';
let rad = null;
function hero(animation = true) {
  return HERO_DESIGN === 'kristall' ? heroKristall() : heroWerkstoffe(animation);
}

async function heroKristall() {
  const { initLattice, STRUKTUREN } = await import('./lattice.js');
  const readout = $('readout');
  readout.classList.remove('werkstoff-info');
  $('rad-zurueck').hidden = $('rad-vor').hidden = true;
  const box = $('strukturen');
  const lattice = initLattice($('werkstoffe'), {
    struktur: 'kfz',
    zellen: 2,
    onChange: (s) => {
      readout.innerHTML = `
        <div><span>Struktur</span><b>${s.name}</b></div>
        <div><span>Koordinationszahl</span><b>${s.kz}</b></div>
        <div><span>Packungsdichte</span><b>${s.packung}</b></div>
        <div><span>Beispiele</span><b>${s.beispiel}</b></div>`;
      box.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.s === s.id));
    },
  });
  box.innerHTML = Object.entries(STRUKTUREN).map(([id, s]) => `<button class="chip${id === 'kfz' ? ' on' : ''}" data-s="${id}">${s.name}</button>`).join('');
  box.addEventListener('click', (e) => e.target.dataset.s && lattice.setStruktur(e.target.dataset.s));
}

// Werkstoff-Rad
// three.js (≈ 690 kB) erst nachladen, damit Cloud, Termine & Co. nicht darauf warten
async function heroWerkstoffe(animation) {
  const { initWerkstoffe, WERKSTOFFE } = await import('./werkstoffe.js');
  const readout = $('readout');
  const box = $('strukturen');
  box.innerHTML = WERKSTOFFE.map((w, i) => `<button class="chip werkstoff-chip" data-i="${i}" style="--w:${w.farbe}"><span class="punkt"></span>${esc(w.kurz)}</button>`).join('');
  rad = initWerkstoffe($('werkstoffe'), {
    animation: einst.animation, // Einstellung kann inzwischen vom Server gekommen sein
    onFokus: (w, i, baum) => {
      readout.style.setProperty('--w', w.farbe);
      readout.classList.toggle('deko-modus', !!w.deko);
      if (w.deko) {
        readout.innerHTML = `
        <div class="werkstoff-kopf"><span class="name"><span class="punkt"></span>${esc(w.kurz)}</span><span class="mono muted">${i + 1} / ${WERKSTOFFE.length}</span></div>
        <h3>${esc(w.name)}</h3>
        <p class="muted">${esc(w.untertitel)}</p>
        <div class="deko" id="deko"></div>`;
        baum?.panel($('deko'));
        box.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', Number(c.dataset.i) === i));
        return;
      }
      readout.innerHTML = `
        <div class="werkstoff-kopf"><span class="name"><span class="punkt"></span>${esc(w.kurz)}</span><span class="mono muted">${i + 1} / ${WERKSTOFFE.length}</span></div>
        <h3>${esc(w.name)}</h3>
        <p class="muted">${esc(w.untertitel)}</p>
        <ul>${w.fakten.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;
      box.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', Number(c.dataset.i) === i));
    },
  });
  box.addEventListener('click', (e) => {
    const c = e.target.closest('[data-i]');
    if (c) rad.gehe(Number(c.dataset.i));
  });
  $('rad-zurueck').onclick = () => rad.weiter(-1);
  $('rad-vor').onclick = () => rad.weiter(1);
}

// ---------- Winter: Schnee über dem Hero (Adventszeit, abschaltbar) ----------
let schnee = null;
async function winter() {
  const an = einst.schnee !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!an) { schnee?.stop(); schnee = null; return; }
  if (schnee) return;
  const { initSchnee, istAdvent } = await import('./schnee.js');
  if (!istAdvent() || schnee || einst.schnee === false) return;
  // Menge stellt jede:r am Besen selbst ein (kurz / viel / aus) – gespeichert im eigenen Konto
  schnee = initSchnee(document.getElementById('top'), {
    menge: einst.schneeMenge,
    aendern: (m) => {
      if (m === 'aus') { speichern({ schnee: false }); $('einst-schnee').checked = false; winter(); }
      else speichern({ schneeMenge: m });
    },
  });
}

// ---------- Termine ----------
// Termine auf die gewählten Kurse beschränken (Vorlesungen + Klausuren)
const gefiltert = (alle) => {
  const termine = gp2Anpassen(alle, gp2Plan, gp2Gruppe); // GP II: Versuche der eigenen Gruppe
  return { ...termine, vorlesungen: termine.vorlesungen.filter((v) => sichtbar(v.kurs)), klausuren: termine.klausuren.filter((k) => sichtbar(k.kurs)) };
};

const isoTag = (d) => fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' }).split('.').reverse().join('-');

function naechsteVorlesung(termine, ab = new Date()) {
  for (let i = 0; i < 60; i++) {
    const iso = isoTag(new Date(ab.getTime() + i * 864e5));
    const kandidaten = termineAm(termine, iso)
      .map((v) => ({ v, start: lokal(iso, v.start), ort: raumAm(v, iso) }))
      .filter((x) => lokal(iso, x.v.ende) > ab)
      .sort((x, y) => x.start - y.start);
    if (kandidaten.length) return kandidaten[0];
  }
  return null;
}

// Karteikarten, die auf diesem Gerät fällig sind (Lernstand liegt in localStorage, siehe lernen.js)
function faelligeKarten() {
  let n = 0;
  try {
    const f = JSON.parse(localStorage.getItem('mawi-lernen') || '{}');
    const erlaubt = { MW3: sichtbar('MW3'), AM: sichtbar('3D') };
    for (const [id, z] of Object.entries(f.karten || {})) if (z?.n && z.f <= Date.now() && erlaubt[id.split('-')[0]]) n++;
  } catch {}
  return n;
}

// „Heute“: was heute noch ansteht, dazu Abgabe, Klausur, Lernen, TU-Frist
function dashboard({ termine, hausaufgaben, tucan: tu }, kurse) {
  const jetzt = new Date();
  const heute = isoTag(jetzt);
  const heuteListe = termineAm(termine, heute)
    .map((v) => ({ v, start: lokal(heute, v.start), ende: lokal(heute, v.ende), ort: raumAm(v, heute) }))
    .filter((x) => x.ende > jetzt).sort((x, y) => x.start - y.start);
  const vl = heuteListe.length ? null : naechsteVorlesung(termine, jetzt);
  const ha = (hausaufgaben?.aufgaben || []).filter((a) => sichtbar(a.kurs)).map((a) => ({ ...a, d: new Date(a.abgabe) })).filter((a) => a.d > jetzt).sort((a, b) => a.d - b.d)[0];
  const kl = termine.klausuren.filter((k) => sichtbar(k.kurs) && k.datum && k.status !== 'unklar').map((k) => ({ ...k, d: lokal(k.datum, k.start) })).filter((k) => k.d > jetzt).sort((a, b) => a.d - b.d)[0];
  const fr = (tu?.fristen || []).filter((f) => f.art !== 'semester').map((f) => ({ ...f, von: lokal(f.von), bis: lokal(f.bis, '23:59') })).filter((f) => f.bis > jetzt).sort((a, b) => a.bis - b.bis)[0];
  const karten = faelligeKarten();
  const farbe = (kurs) => kurse[kurs]?.farbe || 'var(--accent)';
  const karte = (label, titel, sub, ziel, kurs, link) => `
    <${link ? `a href="${link}"` : 'div'} class="card glow stat" style="--c:${farbe(kurs)}">
      <div class="label">${label}</div>
      <div class="value">${titel ? esc(titel) : '—'}</div>
      <div class="meta">${sub || 'nichts geplant'}</div>
      ${ziel ? `<div class="countdown" data-ziel="${ziel.toISOString()}">${countdown(ziel)}</div>` : ''}
    </${link ? 'a' : 'div'}>`;
  const zeile = (x) => `<li style="--c:${farbe(x.v.kurs)}"><span class="mono">${x.v.start}</span><span class="heute-titel"><b>${esc(x.v.titel)}</b><small>${esc(x.v.typ)}${x.ort ? ' · ' + ortLink(x.ort) : ''}</small></span>${x.start <= jetzt ? '<span class="badge accent">läuft</span>' : `<span class="countdown" data-ziel="${x.start.toISOString()}">${countdown(x.start)}</span>`}</li>`;
  const tagName = fmt(jetzt, { weekday: 'long', day: 'numeric', month: 'long' });
  $('dashboard').innerHTML = `
    <div class="card glow heute">
      <div class="label">Heute · ${esc(tagName)}</div>
      ${heuteListe.length ? `<ul class="heute-liste">${heuteListe.slice(0, 4).map(zeile).join('')}</ul>${heuteListe.length > 4 ? `<a class="meta" href="#kalender">+ ${heuteListe.length - 4} weitere</a>` : ''}`
        : `<div class="value">Heute nichts mehr</div><div class="meta">${vl ? `Als Nächstes: ${esc(vl.v.typ)} ${esc(vl.v.titel)} · ${datum(vl.start)} · ${vl.v.start}${vl.ort ? ' · ' + ortLink(vl.ort) : ''}` : 'keine Termine'}</div>`}
    </div>` +
    karte('Nächste Abgabe', ha?.titel, ha && `${datum(ha.d)} · ${fmt(ha.d, { hour: '2-digit', minute: '2-digit' })}`, ha?.d, ha?.kurs) +
    karte('Nächste Klausur', kl?.titel, kl && `${datum(kl.d)} · ${kl.start}${kl.status === 'vorlaeufig' ? ' · vorläufig' : ''}`, kl?.d, kl?.kurs) +
    karte('Lernen', karten ? `${karten} ${karten === 1 ? 'Karte' : 'Karten'} fällig` : 'Weiterlernen', karten ? 'Wiederholungen warten' : 'Karteikarten, Quizze, Simulationen', null, null, '/lernen') +
    (fr ? karte('TU-Frist', fr.titel, jetzt >= fr.von ? `läuft bis ${datum(fr.bis)}` : `${datum(fr.von)} – ${datum(fr.bis)}`, jetzt >= fr.von ? fr.bis : fr.von, null, '#tucan') : '');
  if (!dashboard.uhr) dashboard.uhr = setInterval(() => document.querySelectorAll('[data-ziel]').forEach((el) => (el.textContent = countdown(new Date(el.dataset.ziel)))), 30000);
}

function woche(termine, kurse) {
  const START = 8, ENDE = 19, PX = 50;
  const hoehe = (ENDE - START) * PX;
  const min = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const top = (t) => ((min(t) - START * 60) / 60) * PX;
  const { semester } = termine;

  // Startwoche: aktuelle Woche, vor Semesterbeginn die erste, danach die letzte
  const montagVon = (iso) => addDays(iso, -((new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7));
  const heute = isoTag(new Date());
  const erste = montagVon(semester.start);
  const letzte = montagVon(semester.ende);
  let montag = montagVon(heute < semester.start ? semester.start : heute > semester.ende ? semester.ende : heute);

  function zeichnen() {
    const tage = TAGE.map((_, i) => addDays(montag, i));
    const pause = (semester.pausen || []).find((p) => tage[0] <= p.bis && tage[4] >= p.von);
    const kw = (() => { const t = new Date(montag + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 3); const j = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - j) / 864e5 - 3 + ((j.getUTCDay() + 6) % 7)) / 7); })();
    $('woche-label').innerHTML = `<b>KW ${kw}</b> <span class="muted mono">${tage[0].slice(8)}.${tage[0].slice(5, 7)}. – ${tage[4].slice(8)}.${tage[4].slice(5, 7)}.${tage[4].slice(0, 4)}${pause ? ' · ' + esc(pause.name) : ''}</span>`;
    $('woche-zurueck').disabled = montag <= erste;
    $('woche-vor').disabled = montag >= letzte;

    let html = `<div class="head"></div>` + tage.map((iso, i) => `<div class="head" style="${iso === heute ? 'color:var(--accent)' : ''}">${TAGE[i]} <span class="mono" style="font-size:10px">${iso.slice(8)}.${iso.slice(5, 7)}.</span></div>`).join('');
    html += `<div class="hours" style="height:${hoehe}px">` + Array.from({ length: ENDE - START }, (_, i) => `<div class="hour" style="top:${i * PX}px">${START + i}</div>`).join('') + '</div>';
    for (const iso of tage) {
      html += `<div class="col" style="height:${hoehe}px">`;
      html += Array.from({ length: ENDE - START }, (_, i) => `<div class="line" style="top:${i * PX}px"></div>`).join('');
      const liste = termineAm(termine, iso).sort((a, b) => min(a.start) - min(b.start));
      // Überschneidungen nebeneinander legen
      const bahnen = [];
      for (const v of liste) {
        let i = bahnen.findIndex((ende) => ende <= min(v.start));
        if (i < 0) { i = bahnen.length; bahnen.push(0); }
        bahnen[i] = min(v.ende);
        v._bahn = i;
      }
      for (const v of liste) {
        const parallel = liste.filter((o) => min(o.start) < min(v.ende) && min(v.start) < min(o.ende));
        const n = Math.max(...parallel.map((o) => o._bahn)) + 1;
        const breite = 100 / n;
        const ueberschneidung = parallel.length > 1;
        const raum = raumAm(v, iso);
        const typ = v.typ && v.typ !== 'Vorlesung' ? v.typ : '';
        html += `<div class="slot${typ === 'Übung' ? ' uebung' : ''}${ueberschneidung ? ' konflikt' : ''}" title="${esc(`${v.titel}${typ ? ' (' + typ + ')' : ''} · ${v.start}–${v.ende} · ${raum}${v.hinweis ? ' · ' + v.hinweis : ''}`)}"
          style="--c:${kurse[v.kurs]?.farbe || 'var(--accent)'};top:${top(v.start)}px;height:${top(v.ende) - top(v.start) - 2}px;left:calc(${v._bahn * breite}% + 3px);right:auto;width:calc(${breite}% - 6px)">
          <b>${esc(kurse[v.kurs]?.kurz || v.titel)}</b><span>${v.start}–${v.ende}${typ ? ' · ' + esc(typ) : ''}</span><br><span>${ortLink(raum)}</span></div>`;
      }
      if (iso === heute) {
        const jetzt = parseInt(fmt(new Date(), { hour: '2-digit', hourCycle: 'h23' }), 10) * 60 + Number(fmt(new Date(), { minute: '2-digit' }));
        if (jetzt > START * 60 && jetzt < ENDE * 60) html += `<div class="now-line" style="top:${((jetzt - START * 60) / 60) * PX}px"></div>`;
      }
      html += '</div>';
    }
    $('woche').innerHTML = html;
  }

  $('woche-zurueck').onclick = () => { montag = addDays(montag, -7); zeichnen(); };
  $('woche-vor').onclick = () => { montag = addDays(montag, 7); zeichnen(); };
  $('woche-heute').onclick = () => { montag = montagVon(heute < semester.start ? semester.start : heute > semester.ende ? semester.ende : heute); zeichnen(); };
  zeichnen();

  $('semester-name').textContent = `Stundenplan ${semester.name}`;
  $('semester-info').textContent = `Vorlesungszeit ${datum(lokal(semester.start))} – ${datum(lokal(semester.ende))}${(semester.pausen || []).map((p) => ` · ${p.name} ${datum(lokal(p.von))} – ${datum(lokal(p.bis))}`).join('')}`;
  $('stundenplan-hinweise').innerHTML = (termine.hinweise || []).map((h) => `<div class="card hinweis${h.wichtig ? ' wichtig' : ''}"><h3>${esc(h.titel)}</h3><p class="muted" style="margin:0">${esc(h.text)}</p></div>`).join('');
  if (!$('woche').previousElementSibling?.classList.contains('demo-note')) $('woche').insertAdjacentHTML('beforebegin', demo(termine));
}

// kurz: nur so viele Einträge, Rest über „Alle anzeigen“ (gilt bis zum nächsten Laden)
function terminListe(el, items, kategorie, kurse, kurz = 0, offen = false) {
  const alle = items;
  if (kurz && !offen) items = items.slice(0, kurz);
  el.innerHTML = items.length
    ? items.map((t) => {
        const farbe = kurse[t.kurs]?.farbe || 'var(--accent)';
        if (!t.datum) {
          return `<div class="card row" style="--c:${farbe};opacity:.75">
            <div class="date-tile"><div class="d">?</div><div class="m">offen</div></div>
            <div class="body"><h3>${esc(t.titel)}</h3><div class="meta">${esc(t.hinweis || 'Termin noch nicht bekannt')}</div></div>
            <span class="badge warn">Termin fehlt</span>
          </div>`;
        }
        const d = lokal(t.datum, t.start);
        const unklar = t.status === 'unklar';
        return `<div class="card row" style="--c:${farbe}">
          ${dateTile(d)}
          <div class="body">
            <h3>${esc(t.titel)}${t.termin ? ` <span class="badge">${esc(t.termin)}</span>` : ''}</h3>
            <div class="meta">${datum(lokal(t.datum))} · ${t.start || ''}${t.ende ? '–' + t.ende : ''}${t.ort ? ' · ' + ortLink(t.ort) : ''}</div>
            ${t.hinweis ? `<div class="meta" style="color:var(--warn)">${esc(t.hinweis)}</div>` : ''}
          </div>
          ${unklar ? '<span class="badge warn">Variante unklar</span>' : t.status === 'vorlaeufig' ? `<span class="badge warn">vorläufig</span><span class="countdown">${countdown(d)}</span>` : `<span class="countdown">${countdown(d)}</span>`}
          <button class="btn small" data-ics="${esc(t.id)}" data-kat="${kategorie}">+ Kalender</button>
        </div>`;
      }).join('')
    : '<div class="empty">Keine Termine eingetragen.</div>';
  if (kurz && alle.length > kurz) {
    el.insertAdjacentHTML('beforeend', `<button class="btn n-mehr" data-liste-mehr>${offen ? 'Weniger anzeigen ↑' : `Alle ${alle.length} ${kategorie === 'Klausur' ? 'Klausuren' : 'Termine'} anzeigen ↓`}</button>`);
    el.querySelector('[data-liste-mehr]').onclick = () => terminListe(el, alle, kategorie, kurse, kurz, !offen);
  }
}

async function abo(me) {
  if (me?.name) $('hallo').textContent = `Hallo ${me.name}`;
  if (!me?.kalenderToken) {
    $('abo').innerHTML = '<span class="muted">Abo-Link noch nicht eingerichtet (CALENDAR_TOKEN fehlt).</span>';
    return;
  }
  const liste = meineKurse() ?? (verborgen.length ? (abo.alle || []).filter((k) => !verborgen.includes(k)) : null);
  const url = `${location.origin}/api/calendar?token=${encodeURIComponent(me.kalenderToken)}${liste ? '&kurse=' + liste.map(encodeURIComponent).join(',') : ''}${gp2Gruppe ? '&gp2=' + encodeURIComponent(gp2Gruppe) : ''}`;
  const webcal = url.replace(/^https?:/, 'webcal:');
  $('abo').innerHTML = `
    <code id="abo-url">${esc(url)}</code>
    <button class="btn small" id="kopieren">Kopieren</button>
    <a class="btn small" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}" target="_blank" rel="noopener">Google Kalender</a>
    <a class="btn small" href="${esc(webcal)}">Apple / Outlook</a>`;
  $('kopieren').onclick = async () => {
    await navigator.clipboard.writeText(url);
    $('kopieren').textContent = 'Kopiert ✓';
  };
}

// ---------- Cloud ----------
// Zwei Reiter: "aktuell" = Moodle-Sync (files/cloud), "archiv" = eigene MaWi Cloud (files/mawicloud)
function cloud(index, kursListe) {
  // Kurs zu einem Ordnernamen finden (exakt oder ähnlich, z. B. "Mathe III" → Mathematik III), nur für Farbe/Kürzel
  const norm = (t = '') => t.toLowerCase().replace(/^mawi\b/, 'materialwissenschaft').replace(/mathe\b/, 'mathematik').replace(/[^a-z0-9äöüß ]/g, ' ').replace(/\s+/g, ' ').trim();
  const finde = (name) => {
    const n = norm(name);
    return kursListe.find((k) => [k.ordner, k.name, k.kurz].some((x) => x && norm(x) === n))
      || kursListe.find((k) => [k.ordner, k.kurz].some((x) => x && (n.includes(norm(x)) || norm(x).includes(n))));
  };
  const byOrdner = new Proxy({}, { get: (_, name) => (typeof name === 'string' ? finde(name) : undefined) });
  const bereiche = {
    aktuell: { titel: 'Aktuell · Moodle', leer: 'Noch keine Dateien aus Moodle.', kurse: kursListe.filter((k) => !k.nurKlausur && !k.ohneCloud && sichtbar(k.kuerzel)), index: (index?.kurse || []).filter((k) => sichtbar(finde(k.name)?.kuerzel)) },
    archiv: { titel: 'MaWi Cloud', leer: 'Noch keine Dateien in der MaWi Cloud.', kurse: [], index: (index?.archiv || []).filter((k) => sichtbar(finde(k.name)?.kuerzel)) },
  };
  for (const b of Object.values(bereiche)) {
    b.alle = new Map(b.kurse.map((k) => [k.ordner, []]));
    for (const k of b.index) b.alle.set(k.name, k.ordner);
  }
  let reiter = 'aktuell';
  let auswahl = null;
  try { if (localStorage.getItem('mawi-cloud-reiter') === 'archiv') reiter = 'archiv'; } catch {}

  const zaehle = (ordner) => ordner.reduce((n, o) => n + o.dateien.length, 0);
  const LINK_TYP = { youtube: 'YouTube', playlist: 'Playlist', video: 'Video', moodle: 'Moodle', link: 'Link' };
  const datei = (f, kurs) => f.link ? `
    <a class="file link-${esc(f.typ)}" href="${safeUrl(f.pfad)}" target="_blank" rel="noopener noreferrer">
      ${/^[\w-]{11}$/.test(f.youtube || '') ? `<span class="thumb" style="background-image:url(https://i.ytimg.com/vi/${f.youtube}/mqdefault.jpg)"><span>▶</span></span>` : `<span class="ext">${esc(LINK_TYP[f.typ] || 'Link')}</span>`}
      <span class="name">${esc(f.name)}</span>
      ${kurs ? `<span class="badge">${esc(kurs)}</span>` : ''}
      <span class="meta mono muted">${esc(LINK_TYP[f.typ] || 'Link')} ↗</span>
    </a>` : `
    <a class="file" href="${safeUrl(f.pfad)}" target="_blank" rel="noopener">
      <span class="ext">${esc(f.typ || 'datei')}</span>
      <span class="name">${esc(f.name)}</span>
      ${f.ueberarbeitet ? '<span class="badge accent">✦ überarbeitet</span>' : ''}
      ${kurs ? `<span class="badge">${esc(kurs)}</span>` : ''}
      <span class="meta mono muted">${groesse(f.groesse)}</span>
    </a>`;

  // Ordner als einklappbarer Baum ("Altklausuren / 2019" → verschachtelt). Lose Dateien stehen oben.
  function baum(ordner) {
    const wurzel = { kinder: new Map(), dateien: [] };
    for (const o of ordner) {
      let knoten = wurzel;
      for (const teil of (o.name ? o.name.split(' / ') : [])) {
        if (!knoten.kinder.has(teil)) knoten.kinder.set(teil, { kinder: new Map(), dateien: [] });
        knoten = knoten.kinder.get(teil);
      }
      knoten.dateien.push(...o.dateien);
    }
    const anzahl = (k) => k.dateien.length + [...k.kinder.values()].reduce((n, c) => n + anzahl(c), 0);
    const zeichnen = (k) =>
      k.dateien.map((f) => datei(f)).join('') +
      [...k.kinder.entries()].map(([name, kind]) => `
        <details class="folder">
          <summary><span class="pfeil" aria-hidden="true">›</span><span class="ordner-name">${trenn(name)}</span><span class="badge">${anzahl(kind)}</span></summary>
          <div class="folder-inhalt">${zeichnen(kind)}</div>
        </details>`).join('');
    return zeichnen(wurzel);
  }

  function tabs() {
    $('cloud-tabs').innerHTML = Object.entries(bereiche).map(([id, b]) =>
      `<button class="tab${id === reiter ? ' on' : ''}" data-reiter="${id}" role="tab" aria-selected="${id === reiter}">${b.titel} <span class="mono muted">${zaehle([...b.alle.values()].flat())}</span></button>`).join('');
  }

  function kacheln() {
    const { alle } = bereiche[reiter];
    $('kurse').innerHTML = alle.size
      ? [...alle.entries()].map(([name, ordner], i) => {
          const k = byOrdner[name];
          return `<div class="card course${auswahl === name ? ' selected' : ''}" data-kurs="${esc(name)}" style="--c:${k?.farbe || 'var(--accent)'}" tabindex="0">
            <span class="element lg" style="--c:${k?.farbe || 'var(--accent)'}"><small>${k?.nr ?? i + 1}</small>${esc(k?.kuerzel || name.slice(0, 2))}</span>
            <div><h3>${trenn(reiter === 'archiv' ? name : k?.name || name)}</h3><div class="meta">${zaehle(ordner)} Dateien</div></div>
          </div>`;
        }).join('')
      : '<div class="empty">Noch keine Kurse.</div>';
  }

  function liste() {
    const q = $('suche').value.trim().toLowerCase();
    if (q) {
      // Suche über beide Reiter
      const treffer = [];
      for (const b of Object.values(bereiche))
        for (const [kurs, ordner] of b.alle) for (const o of ordner) for (const f of o.dateien)
          if ((f.name + ' ' + o.name + ' ' + kurs).toLowerCase().includes(q)) treffer.push(datei(f, `${byOrdner[kurs]?.kuerzel || kurs} · ${b.titel}`));
      $('dateien').innerHTML = treffer.length ? `<div class="card">${treffer.join('')}</div>` : '<div class="empty">Keine Treffer.</div>';
      return;
    }
    const b = bereiche[reiter];
    if (!auswahl) {
      $('dateien').innerHTML = zaehle([...b.alle.values()].flat()) ? '' : `<div class="empty">${b.leer}</div>`;
      return;
    }
    const ordner = b.alle.get(auswahl) || [];
    $('dateien').innerHTML = ordner.length
      ? `<div class="card ordner-liste">${baum(ordner)}</div>`
      : '<div class="empty">In diesem Kurs liegen noch keine Dateien.</div>';
  }

  $('cloud-tabs').addEventListener('click', (e) => {
    const t = e.target.closest('[data-reiter]');
    if (!t || t.dataset.reiter === reiter) return;
    reiter = t.dataset.reiter;
    auswahl = null;
    try { localStorage.setItem('mawi-cloud-reiter', reiter); } catch {}
    tabs();
    kacheln();
    liste();
  });
  $('kurse').addEventListener('click', (e) => {
    const k = e.target.closest('[data-kurs]');
    if (!k) return;
    auswahl = auswahl === k.dataset.kurs ? null : k.dataset.kurs;
    kacheln();
    liste();
  });
  $('kurse').addEventListener('keydown', (e) => e.key === 'Enter' && e.target.click());
  $('suche').addEventListener('input', liste);
  tabs();
  kacheln();
  liste();
}

// ---------- Hausaufgaben ----------
// Standard: nur die nächsten offenen Abgaben (max. 3); „Alle anzeigen“ zeigt auch weitere und kürzlich abgelaufene
function aufgaben(data, kurse, alle = false) {
  const jetzt = Date.now();
  const KURZ = 3;
  const gesamt = (data?.aufgaben || [])
    .filter((a) => sichtbar(a.kurs))
    .map((a) => ({ ...a, d: a.abgabe ? new Date(a.abgabe) : null }))
    .filter((a) => !a.d || jetzt - a.d < 14 * 864e5) // länger abgelaufene ausblenden
    .sort((a, b) => (a.d ?? Infinity) - (b.d ?? Infinity));
  const offen = gesamt.filter((a) => !a.d || a.d > jetzt);
  const liste = alle ? [...offen, ...gesamt.filter((a) => a.d && a.d <= jetzt).reverse()] : offen.slice(0, KURZ);
  const weitere = gesamt.length - liste.length;
  $('ha-stand').textContent = data?.aktualisiert ? `Stand ${datum(new Date(data.aktualisiert))}` : '';
  $('aufgaben').innerHTML = demo(data) + (liste.length
    ? liste.map((a) => {
        const rest = a.d ? a.d - jetzt : Infinity;
        const badge = rest < 0 ? '<span class="badge">abgelaufen</span>' : rest < 2 * 864e5 ? '<span class="badge danger">bald fällig</span>' : rest < 7 * 864e5 ? '<span class="badge warn">diese Woche</span>' : '';
        const frist = a.d ? `Abgabe ${datum(a.d)} · ${fmt(a.d, { hour: '2-digit', minute: '2-digit' })}` : 'ohne Abgabetermin';
        return `<div class="card row" style="--c:${kurse[a.kurs]?.farbe || 'var(--accent)'};${rest < 0 ? 'opacity:.55' : ''}">
          <span class="element" style="--c:${kurse[a.kurs]?.farbe || 'var(--accent)'}">${esc(a.kurs)}</span>
          <div class="body">
            <h3>${esc(a.titel)}</h3>
            <div class="meta">${frist} ${a.hinweis ? '· ' + esc(a.hinweis) : ''}</div>
            ${(a.dateien || []).map((f) => `<a class="btn small" style="margin-top:8px" href="${safeUrl(f.pfad)}" target="_blank" rel="noopener">📄 ${esc(f.name)}</a>`).join(' ')}
            ${a.link ? `<a class="btn small" style="margin-top:8px" href="${safeUrl(a.link)}" target="_blank" rel="noopener">In Moodle öffnen ↗</a>` : ''}
          </div>
          ${badge}${a.d ? `<span class="countdown">${countdown(a.d)}</span>` : ''}
        </div>`;
      }).join('')
    : '<div class="empty">Keine offenen Hausaufgaben 🎉</div>')
    + (alle || weitere > 0 ? `<button class="btn n-mehr" id="ha-mehr">${alle ? 'Nur die nächsten anzeigen ↑' : `${weitere} weitere${gesamt.some((a) => a.d && a.d <= jetzt) ? ' (auch abgelaufene)' : ''} anzeigen ↓`}</button>` : '');
  const mehr = $('ha-mehr');
  if (mehr) mehr.onclick = () => { aufgaben(data, kurse, !alle); if (alle) $('hausaufgaben').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
}

// ---------- Nachrichten (Moodle-Ankündigungen) ----------
// Immer nur die drei neuesten; „Alle anzeigen“ gilt nur bis zum nächsten Laden der Seite
function nachrichten(data, kurse, offen = false) {
  const liste = (data?.nachrichten || []).filter((n) => sichtbar(n.kurs));
  $('n-stand').textContent = data?.aktualisiert ? `Stand ${datum(new Date(data.aktualisiert))}` : '';
  try { localStorage.removeItem('mawi-nachrichten-offen'); } catch {}
  const KURZ = 3;
  const zeige = offen ? liste.slice(0, 15) : liste.slice(0, KURZ);
  $('n-liste').innerHTML = liste.length
    ? zeige.map((n) => `
      <article class="card row nachricht" style="--c:${kurse[n.kurs]?.farbe || 'var(--accent)'};align-items:flex-start">
        <span class="element" style="--c:${kurse[n.kurs]?.farbe || 'var(--accent)'}">${esc(n.kurs)}</span>
        <div class="body">
          <div class="meta">${n.datum ? datum(new Date(n.datum)) : ''}</div>
          <h3>${esc(n.titel)}</h3>
          <p class="text${n.text.length > 220 ? ' zu' : ''}">${esc(n.text)}</p>
          ${n.text.length > 220 ? '<button class="mehr">Weiterlesen</button>' : ''}
          <div>
            ${(n.dateien || []).map((f) => `<a class="btn small" style="margin-top:8px" href="${safeUrl(f.pfad)}" target="_blank" rel="noopener">📄 ${esc(f.name)}</a>`).join(' ')}
            ${n.link ? `<a class="btn small" style="margin-top:8px" href="${safeUrl(n.link)}" target="_blank" rel="noopener">In Moodle öffnen ↗</a>` : ''}
          </div>
        </div>
      </article>`).join('')
    : '<div class="empty">Noch keine Nachrichten – sie kommen automatisch aus den Moodle-Ankündigungen.</div>';
  if (liste.length > KURZ) $('n-liste').insertAdjacentHTML('beforeend', `<button class="btn n-mehr" id="n-mehr">${offen ? 'Weniger anzeigen ↑' : `Alle ${Math.min(liste.length, 15)} Nachrichten anzeigen ↓`}</button>`);
  $('n-liste').onclick = (e) => {
    if (e.target.id === 'n-mehr') {
      nachrichten(data, kurse, !offen);
      if (offen) $('nachrichten').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (!e.target.classList.contains('mehr')) return;
    const text = e.target.previousElementSibling;
    text.classList.toggle('zu');
    e.target.textContent = text.classList.contains('zu') ? 'Weiterlesen' : 'Weniger';
  };
}

// ---------- Push-Mitteilungen ----------
function b64ToBytes(b64) {
  const s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

async function push(me) {
  const card = $('push-card');
  const btn = $('push-btn');
  if (!('serviceWorker' in navigator)) return;
  const reg = await navigator.serviceWorker.register('/sw.js').catch(() => null);
  if (!reg || !me?.vapidPublicKey) return;

  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const kannPush = 'PushManager' in window && 'Notification' in window;

  const zeigen = (html) => { card.innerHTML = html; card.hidden = false; };
  const verbergen = () => { card.hidden = true; };

  if (ios && !standalone) {
    if (localStorage.getItem('mawi-ios-hinweis')) return;
    zeigen(`<p>📲 <b>Tipp:</b> Tippe in Safari auf <b>Teilen → Zum Home-Bildschirm</b>. Dann bekommst du Mitteilungen bei neuen Dateien, Hausaufgaben und Ankündigungen.</p>
      <button class="btn small" id="push-ok">Verstanden</button>`);
    $('push-ok').onclick = () => { try { localStorage.setItem('mawi-ios-hinweis', '1'); } catch {} verbergen(); };
    return;
  }
  if (!kannPush) return;

  const schalter = $('einst-push');
  $('einst-push-zeile').hidden = false;
  schalter.onchange = () => umschalten();
  const aktualisieren = async () => {
    const sub = await reg.pushManager.getSubscription();
    schalter.checked = !!sub;
    $('einst-push-info').textContent = Notification.permission === 'denied' ? 'In den Systemeinstellungen blockiert' : 'Neue Dateien, Hausaufgaben und Ankündigungen deiner Kurse';
    schalter.disabled = Notification.permission === 'denied';
    btn.hidden = false;
    const blockiert = Notification.permission === 'denied';
    btn.setAttribute('aria-checked', sub ? 'true' : 'false');
    btn.classList.toggle('an', !!sub);
    btn.disabled = blockiert;
    $('push-text').textContent = blockiert ? 'Mitteilungen blockiert' : 'Mitteilungen';
    btn.title = blockiert ? 'In den Systemeinstellungen blockiert' : sub ? 'Mitteilungen sind an – zum Abschalten tippen' : 'Mitteilungen aktivieren';
    // kleiner Punkt am Avatar, solange Mitteilungen aus sind
    if ($('kopf-punkt')) $('kopf-punkt').hidden = !!sub || blockiert;
    if (!sub && Notification.permission !== 'denied') {
      zeigen(`<p>🔔 Mitteilungen bei neuen Dateien, Hausaufgaben und Ankündigungen?</p><button class="btn primary small" id="push-an">Mitteilungen aktivieren</button>`);
      $('push-an').onclick = umschalten;
    } else verbergen();
  };

  async function umschalten() {
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await fetch('/api/push-subscribe', { method: 'DELETE', body: JSON.stringify(sub) });
      await sub.unsubscribe();
    } else {
      if ((await Notification.requestPermission()) !== 'granted') return aktualisieren();
      const neu = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(me.vapidPublicKey) });
      const res = await fetch('/api/push-subscribe', { method: 'POST', body: JSON.stringify(neu) });
      if (!res.ok) {
        await neu.unsubscribe();
        alert('Mitteilungen sind auf dem Server noch nicht eingerichtet.');
      }
    }
    aktualisieren();
  }
  btn.onclick = umschalten;
  aktualisieren();
}

// ---------- TUCaN ----------
const FRIST_ART = { rueckmeldung: ['Rückmeldung', 'accent'], nachfrist: ['Nachfrist', ''], pruefungsanmeldung: ['Prüfungsanmeldung', 'accent'], semester: ['Semester', ''] };
function tucan(data) {
  if (!data) return;
  $('tucan-stand').textContent = data.aktualisiert ? `Stand ${datum(new Date(data.aktualisiert))}` : '';
  const iso = (d) => d.split('-').reverse().join('.');
  const semester = (data.semester || []).slice(0, 1).map((s) => `<div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(s.name)}</h3><span class="badge">Semester</span></div>
    <div class="meta">Vorlesungen ${iso(s.vlBeginn)} – ${iso(s.vlEnde)}</div>${s.pause ? `<div class="meta">Weihnachtspause ${iso(s.pause.von)} – ${iso(s.pause.bis)}</div>` : ''}</div>`);
  const fristen = (data.fristen || []).filter((f) => lokal(f.bis, '23:59') > Date.now()).map((f) => {
    const von = lokal(f.von), bis = lokal(f.bis, '23:59');
    const aktiv = Date.now() >= von && Date.now() <= bis;
    const [art, ton] = FRIST_ART[f.art] || ['Frist', ''];
    const tage = Math.ceil((bis - Date.now()) / 864e5);
    return `<div class="card${aktiv && ton ? ' glow' : ''}"><div class="row" style="justify-content:space-between"><h3>${esc(f.titel)}</h3><span class="badge${aktiv ? ' accent' : ''}">${aktiv ? 'läuft' : art}</span></div>
      <div class="meta">${f.von === f.bis ? datum(von) : `${datum(von)} – ${datum(bis)}`}${f.betrag ? ` · ${esc(f.betrag)}` : ''}</div>
      ${aktiv && f.von !== f.bis ? `<div class="countdown">endet ${countdown(bis)}</div>` : ''}
      ${f.hinweis && (aktiv || tage <= 30) ? `<p class="muted" style="margin:8px 0 0">${esc(f.hinweis)}</p>` : ''}
      <div class="row" style="margin-top:10px;gap:6px"><button class="btn small" data-ics="${esc(f.id)}" data-kat="${f.art === 'semester' ? 'TU' : 'Frist'}">+ Kalender</button>${f.quelle ? `<a class="btn small" href="${esc(f.quelle)}" target="_blank" rel="noopener">Quelle</a>` : ''}</div></div>`;
  });
  const hinweise = (data.hinweise || []).map((h) => `<div class="card"><div class="meta">${datum(lokal(h.datum))}</div><h3>${esc(h.titel)}</h3><p class="muted" style="margin:0">${esc(h.text)}</p></div>`);
  $('tucan-inhalt').innerHTML = [...semester, ...fristen.slice(0, 8), ...hinweise].join('') || '<div class="empty">Keine Fristen.</div>';
  $('tucan-inhalt').insertAdjacentHTML('beforebegin', demo(data));
}

// ---------- Events ----------
const ART_ICON = { Event: '🎉', Treffen: '👥', Frist: '⏰', Klausur: '📝', Sonstiges: '📌' };
let gemeldeteTermine = [];
function events(data) {
  const liste = [...(data?.events || []), ...gemeldeteTermine].map((e) => ({ ...e, d: lokal(e.datum, e.start || '00:00') })).sort((a, b) => a.d - b.d);
  const kommend = liste.filter((e) => e.d > Date.now() - 864e5);
  $('event-liste').innerHTML = kommend.length
    ? kommend.map((e) => `<div class="card glow${e.gemeldet ? ' gemeldet' : ''}" style="--c:var(--accent-2)">
        <div class="row">${dateTile(e.d)}<div class="body"><h3>${e.gemeldet ? `${ART_ICON[e.art] || ''} ` : ''}${esc(e.titel)}</h3><div class="meta">${e.ganztags ? 'ganztägig' : `${e.start}${e.ende ? '–' + e.ende : ''}`}${e.ort ? ' · ' + esc(e.ort) : ''}</div></div></div>
        ${e.beschreibung ? `<p class="muted" style="margin:12px 0 0;white-space:pre-line">${esc(e.beschreibung)}</p>` : ''}
        <div class="row" style="margin-top:12px;justify-content:space-between"><span class="badge${e.gemeldet ? ' accent' : ''}">${esc(e.veranstalter || 'Mawi')}</span>
          <span class="row" style="gap:6px">${e.darfLoeschen ? `<button class="btn small" data-termin-loeschen="${esc(e.id)}" title="Termin löschen">Löschen</button>` : ''}<button class="btn small" data-ics="${esc(e.id)}" data-kat="Mawi-Event">+ Kalender</button></span></div>
      </div>`).join('')
    : '<div class="empty">Gerade keine Events geplant – trag doch einen ein.</div>';
  const note = $('event-liste').previousElementSibling;
  if (!note?.classList.contains('demo-note')) $('event-liste').insertAdjacentHTML('beforebegin', demo(data));
}

// „Termin melden“: Formular, Senden, Löschen
async function terminMelden(eventsData, evs) {
  const laden = async () => {
    const r = await fetch('/api/termine', { credentials: 'same-origin' }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    gemeldeteTermine = r?.termine || [];
    evs.length = 0;
    evs.push(...(eventsData?.events || []), ...gemeldeteTermine);
    events(eventsData);
    return r;
  };
  const info = await laden();
  const dlg = $('termin-dialog');
  const form = $('termin-form');
  $('termin-melden').onclick = () => {
    if (info && !info.eingerichtet) { alert('Termine melden geht erst, wenn der Speicher (Upstash) eingerichtet ist.'); return; }
    form.reset();
    form.datum.min = new Date().toLocaleDateString('sv-SE');
    $('termin-fehler').textContent = '';
    dlg.showModal();
  };
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
  form.onsubmit = async (e) => {
    if (e.submitter?.value === 'abbrechen') return;
    e.preventDefault();
    const daten = Object.fromEntries(new FormData(form));
    $('termin-senden').disabled = true;
    const r = await fetch('/api/termine', { method: 'POST', credentials: 'same-origin', body: JSON.stringify(daten) }).catch(() => null);
    const antwort = r ? await r.json().catch(() => ({})) : {};
    $('termin-senden').disabled = false;
    if (!r?.ok) { $('termin-fehler').textContent = antwort.fehler || 'Speichern fehlgeschlagen – bitte später nochmal versuchen.'; return; }
    dlg.close();
    await laden();
    document.getElementById('events').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('event-liste').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-termin-loeschen]');
    if (!b || !confirm('Diesen Termin für alle löschen?')) return;
    const r = await fetch(`/api/termine?id=${encodeURIComponent(b.dataset.terminLoeschen)}`, { method: 'DELETE', credentials: 'same-origin' }).catch(() => null);
    if (!r?.ok) alert('Löschen fehlgeschlagen.');
    await laden();
  });
}

// ---------- News ----------
async function news() {
  let data = await json('/api/news');
  if (!data?.news?.length) data = await json('/data/news.json');
  const liste = data?.news || [];
  let filter = null;
  const quellen = [...new Set(liste.map((n) => n.quelle))];
  $('news-filter').innerHTML = quellen.length > 1 ? ['Alle', ...quellen].map((q, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-q="${esc(q)}">${esc(q)}</button>`).join('') : '';
  const render = () => {
    const sichtbar = liste.filter((n) => !filter || n.quelle === filter).slice(0, 12);
    $('news-liste').innerHTML = sichtbar.length
      ? sichtbar.map((n) => `<article class="card news-card">
          <div class="row" style="justify-content:space-between"><span class="badge accent">${esc(n.quelle)}</span><span class="meta">${n.datum ? datum(new Date(n.datum)) : ''}</span></div>
          <h3><a href="${safeUrl(n.link)}" target="_blank" rel="noopener">${esc(n.titel)}</a></h3>
          <p>${esc(n.text)}</p>
        </article>`).join('')
      : '<div class="empty">News konnten gerade nicht geladen werden.</div>';
  };
  $('news-filter').addEventListener('click', (e) => {
    if (!e.target.dataset.q) return;
    filter = e.target.dataset.q === 'Alle' ? null : e.target.dataset.q;
    $('news-filter').querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === e.target));
    render();
  });
  render();
}

// ---------- Klausurplaner (wird erst beim Aufklappen geladen) ----------
let planerDaten = null;
let planer = null; // eine Instanz; neue Daten (z. B. andere Kurswahl) nur nachreichen
async function planerOeffnen() {
  if (!planerDaten) return;
  if (!planer) planer = import('./planer.js').then(({ klausurPlaner }) => klausurPlaner($('planer'), { ...planerDaten, singleCalendar, einzelEvent }));
  (await planer).aktualisieren(planerDaten);
}

// ---------- Start ----------
async function start() {
  akzentAnwenden();
  const geladen = einstellungenLaden().then(akzentAnwenden);
  const datenLaden = Promise.all([
    // Kursinhalte kommen je Konto gefiltert vom Server (api/daten), der Rest direkt
    Promise.all(['termine', 'events', 'hausaufgaben', 'tucan', 'kurse', 'cloud', 'nachrichten', 'gp2-plan'].map((n) => json(['termine', 'hausaufgaben', 'cloud', 'nachrichten'].includes(n) ? `/api/daten?n=${n}` : `/data/${n}.json`))),
    json('/api/me'),
  ]);
  hero(einst.animation);
  geladen.then(winter);
  const [[termine, eventsData, hausaufgaben, tucanData, kursData, index, nachrichtenData, plan], me] = await datenLaden;
  festeKurse = Array.isArray(me?.kurse) ? me.kurse : null;
  gp2Gruppe = me?.gp2Gruppe || null;
  verborgen = Array.isArray(me?.verborgen) ? me.verborgen : [];
  gp2Plan = plan;
  const kursListe = (kursData?.kurse || []).filter((k) => !verborgen.includes(k.kuerzel));
  abo.alle = kursListe.map((k) => k.kuerzel);
  const kurse = Object.fromEntries(kursListe.map((k) => [k.kuerzel, k]));

  // alles, was von der Kurswahl abhängt
  const kursAbhaengig = () => {
    if (termine) {
      const t = gefiltert(termine);
      dashboard({ termine: t, hausaufgaben, tucan: tucanData }, kurse);
      woche(t, kurse);
      // anstehende zuerst, vergangene ans Ende; standardmäßig nur die nächsten drei
      const heuteIso = isoTag(new Date());
      const rang = (k) => (!k.datum ? '2' : k.datum < heuteIso ? '3' + k.datum : '1' + k.datum);
      terminListe($('klausuren'), [...t.klausuren].sort((a, b) => rang(a).localeCompare(rang(b))), 'Klausur', kurse, 3);
      planerDaten = { klausuren: t.klausuren, kurse };
      if ($('planer-box').open) planerOeffnen();
    }
    aufgaben(hausaufgaben, kurse);
    nachrichten(nachrichtenData, kurse);
    if (me) abo(me);
  };
  kursAbhaengig();
  $('planer-box').addEventListener('toggle', () => { if ($('planer-box').open) planerOeffnen(); });
  if (location.hash === '#klausurplaner') { $('planer-box').open = true; $('planer-box').scrollIntoView(); }
  cloud(index, kursListe);
  tucan(tucanData);
  events(eventsData);
  news();
  einstellungsDialog(kursListe, kursAbhaengig);
  geladen.then(() => {
    rad?.setAnimation(einst.animation);
    einstellungsDialog(kursListe, kursAbhaengig);
    if (einst.kurse && !festeKurse) kursAbhaengig();
  });
  abo(me);
  push(me);

  const evs = [...(eventsData?.events || [])];
  terminMelden(eventsData, evs);
  document.addEventListener('click', (e) => {
    const exp = e.target.closest('[data-export]');
    if (exp && termine) {
      const nur = exp.dataset.export || undefined;
      download(`mawi-${nur || 'alles'}.ics`, buildCalendar({ termine: gefiltert(termine), events: evs, fristen: tucanData?.fristen }, { nur }));
    }
    const one = e.target.closest('[data-ics]');
    if (one && termine) {
      const t = [...termine.klausuren, ...evs, ...fristEvents(tucanData?.fristen)].find((x) => x.id === one.dataset.ics && x.datum);
      if (t) download(`${t.id}.ics`, singleCalendar(einzelEvent(t, one.dataset.kat), t.titel));
    }
  });

  // Einblenden beim Scrollen + aktiver Navigationspunkt
  const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && x.target.classList.add('visible')), { threshold: 0.08 });
  document.querySelectorAll('section.block').forEach((s) => { s.classList.add('reveal'); io.observe(s); });
  const links = [...document.querySelectorAll('.nav-links a')];
  const nav = new IntersectionObserver((es) => es.forEach((x) => {
    if (x.isIntersecting) links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + x.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section.block').forEach((s) => nav.observe(s));
}

start();
