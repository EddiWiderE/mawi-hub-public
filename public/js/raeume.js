// Raumfinder: Raum → Gebäude auf der Karte, Route bis zum Eingang, Wegbeschreibungen der Gruppe
import { raeumeIn, raumSchluessel, ausSchluessel, geschoss, routenLinks, zielpunkt, BEKANNT } from './raum.js';

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const json = (url) => fetch(url, { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const L = window.L;

let gebaeude = {};
let raeume = {};
// Schlüssel → Raum: erst exakt in der TUCaN-Liste (auch für Namen wie „Foyer_73.1“), sonst parsen
const finde = (text = '') => { const k = decodeURIComponent(String(text)).replace(/^#/, '').trim(); const x = raeume[k]; return x ? { gebaeude: x.gebaeude, raum: x.raum || k.slice(x.gebaeude.length + 1) } : ausSchluessel(k); }; // aus der TUCaN-Raumsuche: „L2|01 128“ → { typ, plaetze, name, termine }
let karte, flaechen, markierung, standortPunkt, aktuell;

// Räume aus Stundenplan, Klausuren und GP-II-Plan sammeln (mit „wofür“)
function meineRaeume(termine, plan, kurse) {
  const out = new Map();
  const add = (text, wofuer) => {
    for (const r of raeumeIn(text)) {
      const k = raumSchluessel(r);
      if (!out.has(k)) out.set(k, { ...r, wofuer: new Set() });
      if (wofuer) out.get(k).wofuer.add(wofuer);
    }
  };
  const passt = (kurs) => !kurse || !kurs || kurse.includes(kurs);
  for (const v of termine?.vorlesungen || []) {
    if (!passt(v.kurs)) continue;
    add(v.ort, `${v.titel}${v.typ && v.typ !== 'Vorlesung' ? ' (' + v.typ + ')' : ''}`);
    for (const r of Object.values(v.raumwechsel || {})) add(r, `${v.titel} (Raumwechsel)`);
  }
  for (const k of termine?.klausuren || []) if (passt(k.kurs) && k.ort) add(k.ort, `Klausur ${k.titel}`);
  const walk = (o, titel) => {
    if (Array.isArray(o)) return o.forEach((x) => walk(x, titel));
    if (!o || typeof o !== 'object') return;
    const t = o.titel || o.name || titel;
    for (const [k, v] of Object.entries(o)) {
      if ((k === 'ort' || k === 'raum') && typeof v === 'string') add(v, t ? `GP II: ${t}` : 'GP II');
      else walk(v, t);
    }
  };
  if (!kurse || kurse.includes('Gp')) walk(plan?.versuche || plan);
  return [...out.values()].sort((a, b) => raumSchluessel(a).localeCompare(raumSchluessel(b), 'de', { numeric: true }));
}

function karteAnlegen() {
  karte = L.map('karte', { zoomControl: true, scrollWheelZoom: false }).setView([49.8665, 8.665], 14);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>-Mitwirkende',
  }).addTo(karte);
  flaechen = L.layerGroup().addTo(karte);
  // alle TU-Gebäude dezent einzeichnen, anklickbar
  for (const [ref, g] of Object.entries(gebaeude)) {
    for (const u of g.umrisse || []) {
      L.polygon(u, { color: '#8a8f98', weight: 1, fillOpacity: 0.12, className: 'tu-gebaeude' })
        .bindTooltip(`${ref}${g.name ? ' · ' + g.name : ''}`, { sticky: true })
        .on('click', () => zeige({ gebaeude: ref, raum: null }))
        .addTo(karte);
    }
  }
}

const ICON_EINGANG = (haupt) => L.divIcon({ className: 'eingang-icon' + (haupt ? ' haupt' : ''), html: haupt ? '⬤' : '•', iconSize: [16, 16] });

function zeichne(ref) {
  flaechen.clearLayers();
  const g = gebaeude[ref];
  $('karte-hinweis').hidden = !!g?.lat;
  if (!g?.lat) return;
  const teile = (g.umrisse || []).map((u) => L.polygon(u, { color: '#7cf', weight: 3, fillOpacity: 0.35, className: 'tu-gebaeude aktiv' }).addTo(flaechen));
  for (const e of g.eingaenge || []) {
    L.marker([e.lat, e.lon], { icon: ICON_EINGANG(e.art === 'main') })
      .bindTooltip(`${e.art === 'main' ? 'Haupteingang' : 'Eingang'}${e.name ? ' ' + e.name : ''}${e.rollstuhl === 'yes' ? ' · ♿' : ''}`)
      .addTo(flaechen);
  }
  for (const r of g.raeume || []) L.circleMarker([r.lat, r.lon], { radius: 4, weight: 1 }).bindTooltip(`Raum ${r.ref || r.name}${r.ebene != null ? ' · Ebene ' + r.ebene : ''}`).addTo(flaechen);
  const ziel = zielpunkt(g);
  markierung = L.marker([ziel.lat, ziel.lon]).bindTooltip(g.ungefaehr ? 'Lage aus der Adresse (ungefähr)' : ref).addTo(flaechen);
  const box = L.featureGroup(teile.length ? teile : [markierung]).getBounds();
  if (standortPunkt) box.extend(standortPunkt.getLatLng());
  karte.fitBounds(box.pad(0.6), { maxZoom: 18 });
}

function zeige(r, { hash = true } = {}) {
  $('raum-fehler').hidden = true;
  const g = gebaeude[r.gebaeude] || (raeume[raumSchluessel(r)] || Object.values(raeume).some((x) => x.gebaeude === r.gebaeude) ? { ohneLage: true } : null);
  if (!g) {
    $('raum-fehler').textContent = `Gebäude ${r.gebaeude} kenne ich nicht – bitte das Kürzel prüfen (z. B. L2|01, S1|01).`;
    $('raum-fehler').hidden = false;
    return;
  }
  aktuell = r;
  const schluessel = raumSchluessel(r);
  if (hash) history.replaceState(null, '', `#${encodeURIComponent(schluessel)}`);
  $('raum-eingabe').value = schluessel;
  document.querySelectorAll('#meine-raeume .chip').forEach((c) => c.classList.toggle('on', c.dataset.raum === schluessel));
  $('raum-ansicht').hidden = false;
  if (!karte) karteAnlegen();
  setTimeout(() => karte.invalidateSize(), 0);

  // Schätzung nur, wenn sie zur Stockwerkszahl passt (OSM zählt manchmal zu wenig, daher +1 Spielraum)
  const stock = geschoss(r.raum) && !(g.stockwerke && Number(r.raum[0]) > g.stockwerke) ? geschoss(r.raum) : null;
  const info = r.raum ? raeume[schluessel] : null;
  const nachbarn = Object.entries(raeume).filter(([k, x]) => x.gebaeude === r.gebaeude && k !== schluessel);
  const name = g.name || BEKANNT[r.gebaeude] || '';
  $('raum-kopf').innerHTML = `
    <div class="eyebrow">${r.gebaeude.startsWith('L') ? 'Campus Lichtwiese' : r.gebaeude.startsWith('S') ? 'Campus Stadtmitte' : 'TU Darmstadt'}</div>
    <h2 class="raum-titel">${esc(r.raum ? `Raum ${r.raum}` : r.gebaeude)} <span class="muted">${esc(r.raum ? r.gebaeude : '')}</span></h2>
    ${name ? `<p style="margin:4px 0 0">${esc(name)}</p>` : ''}
    <div class="meta">${esc(g.adresse || '')}${g.zusatz && g.zusatz !== name ? ' · ' + esc(g.zusatz) : ''}</div>
    <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">
      ${stock ? `<span class="badge accent" title="Bei dreistelligen Raumnummern steht die erste Ziffer meist für das Stockwerk">vermutlich ${stock}</span>` : ''}
      ${g.stockwerke ? `<span class="badge">${g.stockwerke} Stockwerke</span>` : ''}
      ${g.eingaenge?.some((e) => e.rollstuhl === 'yes') ? '<span class="badge">♿ barrierefreier Eingang</span>' : ''}
    </div>
    ${info ? `<div class="raum-daten">${info.name ? `<b>${esc(info.name)}</b> · ` : ''}${esc(info.typ || 'Raum')}${info.plaetze ? ` · ${info.plaetze} Plätze` : ''}${info.termine ? ` · <a href="${esc(info.termine)}" target="_blank" rel="noopener">Belegung in TUCaN</a>` : ''}</div>`
      : r.raum && Object.keys(raeume).length ? '<p class="muted klein" style="margin:10px 0 0">Dieser Raum steht nicht im TUCaN-Raumverzeichnis (z. B. Büro oder Labor ohne Lehrbetrieb) – das Gebäude stimmt trotzdem.</p>' : ''}
    ${aktuell.wofuer?.size ? `<p class="muted klein" style="margin:10px 0 0">${[...aktuell.wofuer].map(esc).join(' · ')}</p>` : ''}
    ${nachbarn.length ? `<details class="raum-nachbarn"${r.raum ? '' : ' open'}><summary class="muted klein">${nachbarn.length} Räume in ${esc(r.gebaeude)}</summary><div class="raum-chips">${nachbarn.map(([k, x]) => `<button class="chip" type="button" data-raum="${esc(k)}" title="${esc([x.name, x.typ, x.plaetze && x.plaetze + ' Plätze'].filter(Boolean).join(' · '))}">${esc(x.raum || x.tucan)}</button>`).join('')}</div></details>` : ''}`;

  const ziel = zielpunkt(g);
  $('route-ziel').textContent = ziel?.eingang ? 'Ziel: Gebäudeeingang (aus OpenStreetMap)'
    : ziel?.ungefaehr ? 'Ziel: Gebäudeadresse – Lage nur über die Adresse bekannt'
    : ziel ? 'Ziel: Gebäudemitte – Eingänge sind für dieses Gebäude nicht eingetragen'
    : 'Ziel: Gebäudeadresse – für dieses Gebäude gibt es keine Kartendaten';
  const l = routenLinks(ziel?.lat, ziel?.lon, `TU Darmstadt ${r.gebaeude}`, g.adresse || `TU Darmstadt ${r.gebaeude}`);
  $('routen').innerHTML = `
    <a class="btn small primary" href="${l.google}" target="_blank" rel="noopener">🚶 Google Maps</a>
    <a class="btn small" href="${l.apple}" target="_blank" rel="noopener"> Apple Karten</a>
    <a class="btn small" href="${l.osm}" target="_blank" rel="noopener">OpenStreetMap</a>
    <a class="btn small" href="${l.googleOepnv}" target="_blank" rel="noopener">🚋 mit Bus &amp; Bahn</a>`;

  const f = g.foto;
  $('foto-karte').hidden = !f;
  if (f) $('foto-karte').innerHTML = `<img class="raum-foto" src="${esc(f.url)}" alt="Foto ${esc(r.gebaeude)}" loading="lazy" referrerpolicy="no-referrer">
    <p class="muted klein" style="margin:8px 0 0">Foto: ${esc(f.urheber || 'unbekannt')} · ${esc(f.lizenz)} · <a href="${esc(f.seite)}" target="_blank" rel="noopener">Wikimedia Commons</a></p>`;

  zeichne(r.gebaeude);
  wegeLaden(schluessel);
}

// ---------- Wegbeschreibungen ----------
let wegeAktiv = true;
async function wegeLaden(schluessel) {
  $('wege-liste').innerHTML = '<div class="empty">Lädt …</div>';
  const d = await json(`/api/wege?raum=${encodeURIComponent(schluessel)}`);
  if (aktuell && raumSchluessel(aktuell) !== schluessel) return;
  wegeAktiv = !!d?.eingerichtet;
  $('weg-form').hidden = !wegeAktiv;
  const wege = d?.wege || [];
  $('wege-zahl').textContent = wege.length ? `${wege.length} Tipp${wege.length > 1 ? 's' : ''}` : '';
  $('wege-liste').innerHTML = !wegeAktiv
    ? '<div class="empty">Wegbeschreibungen sind auf dem Server noch nicht eingerichtet.</div>'
    : wege.length
      ? wege.map((w) => `<div class="weg"><p style="margin:0;white-space:pre-line">${esc(w.text)}</p>
          <div class="row" style="justify-content:space-between;margin-top:6px"><span class="muted klein">${esc(w.von)} · ${new Date(w.erstellt).toLocaleDateString('de-DE')}</span>
          ${w.darfLoeschen ? `<button class="btn small" data-weg-loeschen="${esc(w.id)}">Löschen</button>` : ''}</div></div>`).join('')
      : '<div class="empty">Noch keine Beschreibung – warst du schon mal da? Schreib kurz, wie man hinkommt.</div>';
}

function wegeFormular() {
  $('weg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!aktuell?.raum) { $('weg-fehler').textContent = 'Bitte zuerst einen konkreten Raum wählen.'; $('weg-fehler').hidden = false; return; }
    $('weg-senden').disabled = true;
    const r = await fetch('/api/wege', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ raum: raumSchluessel(aktuell), text: $('weg-text').value }) });
    const d = await r.json().catch(() => ({}));
    $('weg-senden').disabled = false;
    if (!r.ok) { $('weg-fehler').textContent = d.fehler || 'Speichern hat nicht geklappt.'; $('weg-fehler').hidden = false; return; }
    $('weg-fehler').hidden = true;
    $('weg-text').value = '';
    wegeLaden(raumSchluessel(aktuell));
  });
  $('wege-liste').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-weg-loeschen]');
    if (!b || !confirm('Beschreibung löschen?')) return;
    await fetch(`/api/wege?raum=${encodeURIComponent(raumSchluessel(aktuell))}&id=${encodeURIComponent(b.dataset.wegLoeschen)}`, { method: 'DELETE', credentials: 'same-origin' });
    wegeLaden(raumSchluessel(aktuell));
  });
}

// ---------- eigener Standort ----------
function standort() {
  if (!navigator.geolocation) { $('standort-info').textContent = 'Standort wird vom Browser nicht unterstützt.'; return; }
  $('standort-info').textContent = 'Suche Standort …';
  navigator.geolocation.watchPosition((p) => {
    const ll = [p.coords.latitude, p.coords.longitude];
    if (!standortPunkt) {
      standortPunkt = L.circleMarker(ll, { radius: 8, weight: 3, color: '#fff', fillColor: '#2a7fff', fillOpacity: 1 }).bindTooltip('Du').addTo(karte);
      const g = aktuell && gebaeude[aktuell.gebaeude];
      if (g?.lat) karte.fitBounds(L.latLngBounds([ll, [g.lat, g.lon]]).pad(0.3), { maxZoom: 18 });
    } else standortPunkt.setLatLng(ll);
    const g = aktuell && gebaeude[aktuell.gebaeude];
    const ziel = g && zielpunkt(g);
    $('standort-info').textContent = ziel ? `noch ca. ${Math.round(karte.distance(ll, [ziel.lat, ziel.lon]))} m Luftlinie` : '';
  }, () => { $('standort-info').textContent = 'Standort nicht freigegeben.'; }, { enableHighAccuracy: true, maximumAge: 10000 });
}

async function start() {
  const [daten, termine, plan, me, raumDaten] = await Promise.all([json('/data/gebaeude.json'), json('/api/daten?n=termine'), json('/data/gp2-plan.json'), json('/api/me'), json('/data/raeume.json')]);
  gebaeude = daten?.gebaeude || {};
  raeume = raumDaten?.raeume || {};
  if (me?.name && $('hallo')) $('hallo').textContent = `Hallo ${me.name}`;
  const meine = meineRaeume(termine, plan, me?.kurse || null);
  $('meine-raeume').innerHTML = meine.length
    ? `<span class="muted klein">Aus deinem Stundenplan:</span> ` + meine.map((r) => `<button class="chip" type="button" data-raum="${esc(raumSchluessel(r))}" title="${esc([...r.wofuer].join(' · '))}">${esc(raumSchluessel(r))}</button>`).join('')
    : '';
  const vorschlag = (k) => { const x = raeume[k]; return x ? [x.name, x.typ, x.plaetze && `${x.plaetze} Plätze`].filter(Boolean).join(' · ') : gebaeude[k]?.name || ''; };
  $('raum-liste').innerHTML = [...new Set([...meine.map(raumSchluessel), ...Object.keys(raeume), ...Object.keys(gebaeude)])].map((k) => `<option value="${esc(k)}">${esc(vorschlag(k))}</option>`).join('');
  if (Object.keys(raeume).length) $('raum-eingabe').placeholder = `Einer von ${Object.keys(raeume).length} Räumen, z. B. L2|01 128 oder S1|01 A1`;
  // Räume im Gebäude anklickbar
  $('raum-kopf').addEventListener('click', (e) => {
    const b = e.target.closest('[data-raum]');
    if (b) zeige(meine.find((m) => raumSchluessel(m) === b.dataset.raum) || finde(b.dataset.raum));
  });
  $('meine-raeume').addEventListener('click', (e) => {
    const b = e.target.closest('[data-raum]');
    if (b) zeige(meine.find((r) => raumSchluessel(r) === b.dataset.raum));
  });
  $('raum-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const r = finde($('raum-eingabe').value);
    if (!r) { $('raum-fehler').textContent = 'Das sieht nicht nach einer TU-Raumangabe aus – Beispiel: L201/128, L2|01 128 oder S1|01 A1.'; $('raum-fehler').hidden = false; return; }
    zeige(meine.find((m) => raumSchluessel(m) === raumSchluessel(r)) || r);
  });
  $('standort').addEventListener('click', standort);
  wegeFormular();
  if (daten?._quelle) $('raum-quelle').textContent = daten._quelle;
  const start = location.hash.length > 1 && finde(location.hash.slice(1));
  if (start) zeige(meine.find((m) => raumSchluessel(m) === raumSchluessel(start)) || start, { hash: false });
}

start();
