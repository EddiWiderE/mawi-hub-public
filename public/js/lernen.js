// Lernen: Karteikarten (Fragenkatalog MaWi III, gewichtet nach Altklausuren) und kurze Klausuraufgaben.
// Fortschritt: localStorage als Sofort-Speicher, /api/lernen hält ihn je Konto auf allen Geräten gleich.

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TAG_MS = 864e5;
// Kartensätze (Fächer). kurs = Präfix der Fortschritts-Schlüssel, kuerzel = Kurs aus kurse.json
const DECKS = {
  mw3: { datei: '/data/lernen-mw3.json', kurs: 'MW3', kuerzel: 'MW3', eyebrow: 'Lernen · Materialwissenschaft III', titel: 'Karteikarten &amp; Klausuraufgaben',
    text: 'Fragenkatalog Prof. Durst – gewichtet nach 10 Altklausuren. Was fast immer drankommt, kommt hier zuerst und öfter.', einheit: 'VL', alle: 'Alle Vorlesungen',
    relText: (k) => `In ${k.neu} von 6 Klausuren seit 2015, insgesamt ${k.ges} von 10` },
  am: { datei: '/data/lernen-am.json', kurs: 'AM', kuerzel: '3D', eyebrow: 'Lernen · 3D-Druck und Additive Fertigung', titel: 'Karteikarten',
    text: 'Aus der Musterlösung SS 2019 und 9 Gedächtnisprotokollen – gewichtet danach, wie oft eine Frage in den 10 Klausuren vorkam.', einheit: 'Kap.', alle: 'Alle Kapitel',
    relText: (k) => `In ${k.neu} von 10 Klausuren` },
};
let deck = DECKS.mw3;
const deckCache = {};
const CACHE = 'mawi-lernen';
const OPTIONEN = 'mawi-lernen-optionen';

// ---------- Text-Formatierung: _{x} tief, ^{x} hoch, **fett**, "• " Aufzählung ----------
function inline(t) {
  return esc(t)
    .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>')
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
export function formatiere(text = '') {
  let html = '';
  let liste = null; // 'ul' | 'ol'
  const zu = () => { if (liste) { html += `</${liste}>`; liste = null; } };
  const zeilen = text.split('\n');
  for (let i = 0; i < zeilen.length; i++) {
    const z = zeilen[i].trim();
    if (z.startsWith('```')) {
      // Skizze/Code-Block unverändert in Monospace
      zu();
      const block = [];
      while (++i < zeilen.length && !zeilen[i].trim().startsWith('```')) block.push(zeilen[i]);
      html += `<pre class="skizze">${esc(block.join('\n'))}</pre>`;
      continue;
    }
    if (z.startsWith('|')) {
      zu();
      const reihen = [];
      for (; i < zeilen.length && zeilen[i].trim().startsWith('|'); i++) reihen.push(zeilen[i].trim());
      i--;
      const zellen = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const kopf = zellen(reihen[0]);
      const rumpf = reihen.slice(1).filter((r) => !/^\|[\s:|-]+\|$/.test(r)).map(zellen);
      html += `<div class="tabelle"><table><thead><tr>${kopf.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rumpf.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }
    if (!z) continue;
    const ul = /^(?:• |- |\* )(.*)$/.exec(z);
    const ol = /^\d+[.)] (.*)$/.exec(z);
    if (ul || ol) {
      const art = ul ? 'ul' : 'ol';
      if (liste !== art) { zu(); html += `<${art}>`; liste = art; }
      html += `<li>${inline((ul || ol)[1])}</li>`;
    } else {
      zu();
      html += `<p>${inline(z)}</p>`;
    }
  }
  zu();
  return html;
}

// ---------- Gewichtung nach Altklausuren ----------
// neu = in wie vielen der 6 Klausuren im aktuellen Format die Frage vorkam (0–6)
// rel = Anteil der Klausuren (aktuelles Format), in denen die Frage vorkam (0–1)
const rel = (k) => k.rel ?? (k.neu || 0) / 6;
export function relevanz(k) {
  if (rel(k) >= 0.8) return { stufe: 'hoch', text: 'fast immer dran', klasse: 'danger' };
  if (rel(k) >= 0.5) return { stufe: 'mittel', text: 'häufig', klasse: 'warn' };
  if (k.neu >= 1 || k.ges >= 1) return { stufe: 'niedrig', text: 'selten', klasse: 'accent' };
  return { stufe: 'nie', text: 'nie abgefragt', klasse: '' };
}
const gewicht = (k) => 0.5 + 6 * rel(k) + 0.25 * (k.ges - k.neu);

// ---------- Wiederholungsplanung (SM-2, vereinfacht) ----------
// Bewertung: 1 Nochmal, 2 Schwer, 3 Gut, 4 Leicht. Klausurrelevante Karten bekommen kürzere Abstände.
const heute0 = (jetzt = Date.now()) => { const d = new Date(jetzt); d.setHours(4, 0, 0, 0); return d.getTime() > jetzt ? d.getTime() - TAG_MS : d.getTime(); };
export function planen(alt, bewertung, karte, jetzt = Date.now()) {
  const s = alt ? { ...alt } : { i: 0, e: 2.5, n: 0, l: 0 };
  const neuKarte = !s.n;
  const faktor = 1 - 0.36 * (karte ? rel(karte) : 0); // in jeder Klausur dran → 64 % der normalen Abstände
  if (bewertung === 1) {
    s.i = 0;
    s.l = (s.l || 0) + (neuKarte ? 0 : 1);
    s.e = Math.max(1.3, s.e - 0.2);
  } else if (bewertung === 2) {
    s.i = neuKarte ? 1 : Math.max(1, s.i * 1.2);
    s.e = Math.max(1.3, s.e - 0.15);
  } else if (bewertung === 3) {
    s.i = neuKarte || s.i < 1 ? 1 : s.i * s.e;
  } else {
    s.i = neuKarte || s.i < 1 ? 3 : s.i * s.e * 1.3;
    s.e = Math.min(3, s.e + 0.15);
  }
  if (s.i >= 1) s.i = Math.max(1, Math.round(s.i * faktor * 10) / 10);
  s.n = (s.n || 0) + 1;
  s.s = bewertung;
  s.f = s.i < 1 ? jetzt + 60e3 : heute0(jetzt) + Math.round(s.i) * TAG_MS;
  s.t = jetzt;
  return s;
}
const intervallText = (s) => (s.i < 1 ? '< 1 min' : s.i < 1.5 ? '1 Tag' : s.i < 30 ? `${Math.round(s.i)} Tage` : `${Math.round(s.i / 30)} Mon.`);
// Wie sicher sitzt eine Karte? 0 (neu/vergessen) … 1 (≥ 3 Wochen Abstand)
export const sicherheit = (s) => (!s || !s.n ? 0 : s.s === 1 ? 0.1 : Math.min(1, (s.i + 1) / 22));

// ---------- Zustand ----------
let daten = null;
let fortschritt = { karten: {}, aufgaben: {}, tage: {} };
let optionen = { modus: 'fokus', vl: 0, neuProTag: 20, nieAusblenden: false, aufgabenThema: '' };
let ansicht = 'karten';
let kontoSpeicher = null; // null = unbekannt, true = Konto, false = nur Gerät
try { fortschritt = { ...fortschritt, ...JSON.parse(localStorage.getItem(CACHE) || '{}') }; } catch {}
try { optionen = { ...optionen, ...JSON.parse(localStorage.getItem(OPTIONEN) || '{}') }; } catch {}

const kid = (k) => `${deck.kurs}-${k.nr}`;
const zustand = (k) => fortschritt.karten[kid(k)];
const tagKey = (jetzt = Date.now()) => new Date(jetzt - 4 * 3600e3).toLocaleDateString('sv-SE');

function mischen(a, b) {
  const out = { karten: { ...a.karten }, aufgaben: { ...a.aufgaben }, tage: { ...a.tage } };
  for (const art of ['karten', 'aufgaben']) for (const [id, e] of Object.entries(b[art] || {})) if (!out[art][id] || e.t >= out[art][id].t) out[art][id] = e;
  for (const [d, n] of Object.entries(b.tage || {})) out.tage[d] = Math.max(n, out.tage[d] || 0);
  return out;
}

// ---------- Speichern ----------
let sendeTimer = null;
let ungesendet = false;
function speichern() {
  try { localStorage.setItem(CACHE, JSON.stringify(fortschritt)); } catch {}
  ungesendet = true;
  clearTimeout(sendeTimer);
  sendeTimer = setTimeout(senden, 1500);
  status('speichert …');
}
async function senden(keepalive = false) {
  if (!ungesendet) return;
  ungesendet = false;
  try {
    const r = await fetch('/api/lernen', { method: 'PUT', credentials: 'same-origin', keepalive, body: JSON.stringify(fortschritt) });
    if (!r.ok) throw new Error(r.status);
    const { fortschritt: server } = await r.json();
    fortschritt = mischen(fortschritt, server);
    try { localStorage.setItem(CACHE, JSON.stringify(fortschritt)); } catch {}
    kontoSpeicher = true;
  } catch {
    kontoSpeicher = false;
  }
  status();
}
function status(text) {
  $('lern-status').textContent = text || (kontoSpeicher ? '✓ im Konto gespeichert' : kontoSpeicher === false ? 'nur auf diesem Gerät gespeichert' : '');
}
if (typeof document !== 'undefined') {
  addEventListener('pagehide', () => senden(true));
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && senden(true));
}
const optionenSpeichern = () => { try { localStorage.setItem(OPTIONEN, JSON.stringify(optionen)); } catch {} };

function zaehleTag() {
  const t = tagKey();
  fortschritt.tage[t] = (fortschritt.tage[t] || 0) + 1;
}

// ---------- Statistik ----------
function statistik() {
  const jetzt = Date.now();
  let gewSumme = 0, gewSicher = 0, gelernt = 0, faellig = 0;
  for (const k of daten.karten) {
    const s = zustand(k);
    gewSumme += gewicht(k);
    gewSicher += gewicht(k) * sicherheit(s);
    if (s?.n) { gelernt++; if (s.f <= jetzt) faellig++; }
  }
  let serie = 0;
  for (let d = Date.now(); fortschritt.tage[tagKey(d)]; d -= TAG_MS) serie++;
  const heute = fortschritt.tage[tagKey()] || 0;
  const neuHeute = daten.karten.filter((k) => { const s = zustand(k); return s?.n && s.erst && tagKey(s.erst) === tagKey(); }).length;
  return { fitness: Math.round((100 * gewSicher) / gewSumme), gelernt, faellig, serie, heute, neuHeute };
}
function statsZeichnen() {
  const s = statistik();
  const a = Object.values(fortschritt.aufgaben);
  $('lern-stats').innerHTML = `
    <div class="lern-stat"><span class="label">Klausurfitness</span><b>${s.fitness} %</b><small>gewichtet nach Altklausuren</small><span class="balken"><i style="width:${s.fitness}%"></i></span></div>
    <div class="lern-stat"><span class="label">Fällig</span><b>${s.faellig}</b><small>Wiederholungen jetzt</small></div>
    <div class="lern-stat"><span class="label">Gelernt</span><b>${s.gelernt}<span class="muted"> / ${daten.karten.length}</span></b><small>Karten gesehen</small></div>
    ${daten.aufgaben.length ? `<div class="lern-stat"><span class="label">Aufgaben</span><b>${daten.aufgaben.filter((x) => fortschritt.aufgaben[x.id]?.z).length}<span class="muted"> / ${daten.aufgaben.length}</span></b><small>zuletzt richtig</small></div>` : ''}
    <div class="lern-stat"><span class="label">Serie</span><b>${s.serie} ${s.serie === 1 ? 'Tag' : 'Tage'}</b><small>${s.heute} Antworten heute</small></div>`;
}

// ---------- Karteikarten ----------
let sitzung = null;

// nurSim: nur Karten, die zu einer Simulation gehören (Link „Passende Karteikarten“ auf der Simulationsseite)
let nurSim = null;
const simVonKarte = (k) => (simKarten[fachAktiv]?.[String(k.nr)] || '').split('#')[0];
function kartenAuswahl() {
  if (nurSim) return daten.karten.filter((k) => simVonKarte(k) === nurSim);
  return daten.karten.filter((k) => (!optionen.vl || k.vl === optionen.vl) && !(optionen.nieAusblenden && k.neu === 0 && k.ges === 0));
}

// Reihenfolge: fällige Wiederholungen (relevanteste und am längsten überfällige zuerst), dann neue Karten nach Relevanz
function warteschlange() {
  const jetzt = Date.now();
  const auswahl = kartenAuswahl();
  if (optionen.modus === 'alle' || nurSim) return auswahl.map((k) => k.nr);
  const faellig = auswahl.filter((k) => zustand(k)?.n && zustand(k).f <= jetzt)
    .sort((a, b) => gewicht(b) - gewicht(a) || zustand(a).f - zustand(b).f);
  const st = statistik();
  const frei = Math.max(0, optionen.neuProTag - st.neuHeute);
  const neu = auswahl.filter((k) => !zustand(k)?.n)
    .sort((a, b) => b.neu - a.neu || b.ges - a.ges || a.nr - b.nr)
    .slice(0, optionen.modus === 'fokus' ? frei : Infinity);
  return [...faellig, ...neu].map((k) => k.nr);
}

function sitzungStarten() {
  sitzung = { liste: warteschlange(), pos: 0, umgedreht: false, erledigt: 0, nochmal: [] };
  karteZeichnen();
}

function filterZeichnen() {
  const vlOpt = [`<option value="0">${deck.alle}</option>`, ...daten.vorlesungen.map((v) => `<option value="${v.nr}"${optionen.vl === v.nr ? ' selected' : ''}>${v.nr}. ${esc(v.titel)}</option>`)].join('');
  if (nurSim) {
    const x = (sims?.simulations || []).find((y) => y.slug === nurSim);
    $('karten-filter').innerHTML = `<button class="chip on" id="nur-sim-aus" title="Filter aufheben">Nur Karten zu „${esc(x?.title || nurSim)}“ ✕</button>`;
    $('nur-sim-aus').onclick = () => { nurSim = null; history.replaceState(null, '', location.pathname + location.hash); filterZeichnen(); sitzungStarten(); };
    return;
  }
  $('karten-filter').innerHTML = `
    <div class="chips" role="radiogroup" aria-label="Modus">
      <button class="chip${optionen.modus === 'fokus' ? ' on' : ''}" data-modus="fokus" title="Fällige Wiederholungen + neue Karten, klausurrelevante zuerst">Klausurfokus</button>
      <button class="chip${optionen.modus === 'alle' ? ' on' : ''}" data-modus="alle" title="Alle Karten der Auswahl der Reihe nach">Alle der Reihe nach</button>
    </div>
    <select id="vl-wahl" class="lern-select" aria-label="Vorlesung">${vlOpt}</select>
    <label class="lern-check"><input type="checkbox" class="schalter klein" id="nie-aus" ${optionen.nieAusblenden ? 'checked' : ''}> nie Abgefragtes ausblenden</label>
    <label class="lern-check">Neue pro Tag <select id="neu-pro-tag" class="lern-select">${[10, 20, 30, 50, 110].map((n) => `<option${optionen.neuProTag === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
  $('karten-filter').onclick = (e) => {
    const b = e.target.closest('[data-modus]');
    if (!b) return;
    optionen.modus = b.dataset.modus;
    optionenSpeichern(); filterZeichnen(); sitzungStarten();
  };
  $('vl-wahl').onchange = (e) => { optionen.vl = Number(e.target.value); optionenSpeichern(); sitzungStarten(); };
  $('nie-aus').onchange = (e) => { optionen.nieAusblenden = e.target.checked; optionenSpeichern(); sitzungStarten(); };
  $('neu-pro-tag').onchange = (e) => { optionen.neuProTag = Number(e.target.value); optionenSpeichern(); sitzungStarten(); };
}

function klausurLeiste(k) {
  return `<div class="klausur-leiste" title="In welchen Altklausuren kam die Frage vor?"><span class="titel">Altklausuren</span>${daten.klausuren.map((kl, i) => {
    const t = k.klausuren.find((x) => x.k === kl);
    return `<span class="kl${t ? ' ' + t.g : ''}${daten.neuesFormat.includes(kl) ? ' neu' : ''}" title="${esc(kl)}: ${t ? (t.g === 'voll' ? 'direkt abgefragt' : 'teilweise') : 'nicht dran'}">${esc(kl.replace(/^(\d\d)\/(\d\d)/, '$2'))}</span>`;
  }).join('')}</div>`;
}

function karteZeichnen() {
  const bereich = $('karten-bereich');
  statsZeichnen();
  if (!sitzung.liste.length || sitzung.pos >= sitzung.liste.length) {
    const st = statistik();
    const naechste = daten.karten.map(zustand).filter((s) => s?.n && s.f > Date.now()).sort((a, b) => a.f - b.f)[0];
    bereich.innerHTML = `<div class="empty lern-fertig">
      <div class="gross">${sitzung.erledigt ? '🎉' : '✓'}</div>
      <h3>${sitzung.erledigt ? `${sitzung.erledigt} Karten geschafft` : 'Gerade nichts fällig'}</h3>
      <p>${naechste ? `Nächste Wiederholung ${new Date(naechste.f).toLocaleString('de-DE', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}.` : ''} ${st.neuHeute >= optionen.neuProTag && optionen.modus === 'fokus' ? 'Tageslimit für neue Karten erreicht.' : ''}</p>
      <div class="lern-aktionen">
        ${optionen.modus === 'fokus' ? '<button class="btn" id="mehr-neu">Noch 10 neue Karten</button>' : ''}
        ${daten.aufgaben?.length ? '<button class="btn" id="zu-aufgaben">Klausuraufgaben üben</button>' : ''}
      </div></div>`;
    $('mehr-neu') && ($('mehr-neu').onclick = () => { optionen.neuProTag += 10; optionenSpeichern(); filterZeichnen(); sitzungStarten(); });
    $('zu-aufgaben') && ($('zu-aufgaben').onclick = () => wechsle('aufgaben'));
    return;
  }
  const k = daten.karten.find((x) => x.nr === sitzung.liste[sitzung.pos]);
  const s = zustand(k);
  const r = relevanz(k);
  const v = daten.vorlesungen.find((x) => x.nr === k.vl);
  const rest = sitzung.liste.length - sitzung.pos;
  const vorschau = [1, 2, 3, 4].map((b) => intervallText(planen(s, b, k)));
  bereich.innerHTML = `
    <div class="sitzung-kopf mono muted">
      <span>${rest} übrig${s?.n ? ' · Wiederholung' : ' · neu'}</span>
      <span class="sitzung-balken"><i style="width:${(100 * sitzung.pos) / sitzung.liste.length}%"></i></span>
    </div>
    <div class="karteikarte${sitzung.umgedreht ? ' umgedreht' : ''}" id="karte" tabindex="0" aria-live="polite">
      <div class="seite vorne">
        <div class="karte-kopf">
          <span class="mono muted">${deck.einheit} ${k.vl} · ${esc(v.titel)} · Nr. ${k.nr}</span>
          <span class="badge ${r.klasse}" title="${esc(deck.relText(k))}">${r.text} · ${k.neu}/${daten.neuesFormat.length}</span>
        </div>
        <h2 class="karte-frage">${inline(k.frage)}</h2>
        ${klausurLeiste(k)}
        <button class="btn primary karte-umdrehen" id="umdrehen">Antwort zeigen <kbd>Leertaste</kbd></button>
      </div>
      <div class="seite hinten">
        <div class="karte-kopf">
          <span class="mono muted">${inline(k.kurz)}</span>
          <span class="karte-badges">${k.quelle ? `<span class="badge" title="Herkunft der Antwort">${esc(k.quelle)}</span>` : ''}<span class="badge ${r.klasse}">${k.neu}/${daten.neuesFormat.length}${daten.neuesFormat.length !== daten.klausuren.length ? ` · ${k.ges}/${daten.klausuren.length}` : ''}</span></span>
        </div>
        <div class="karte-antwort">${formatiere(k.antwort)}</div>
        ${simLink(k)}
        <div class="bewertung" role="group" aria-label="Wie gut wusstest du es?">
          ${['Nochmal', 'Schwer', 'Gut', 'Leicht'].map((t, i) => `<button class="btn bew b${i + 1}" data-bew="${i + 1}"><span>${t}</span><small>${vorschau[i]}</small><kbd>${i + 1}</kbd></button>`).join('')}
        </div>
      </div>
    </div>`;
  $('umdrehen').onclick = umdrehen;
  bereich.querySelector('.bewertung').onclick = (e) => {
    const b = e.target.closest('[data-bew]');
    if (b) bewerten(Number(b.dataset.bew));
  };
  if (!sitzung.umgedreht) $('karte').focus({ preventScroll: true });
}

function umdrehen() {
  if (!sitzung || sitzung.umgedreht) return;
  sitzung.umgedreht = true;
  $('karte').classList.add('umgedreht');
}

function bewerten(b) {
  if (!sitzung?.umgedreht) return;
  const k = daten.karten.find((x) => x.nr === sitzung.liste[sitzung.pos]);
  const alt = zustand(k);
  const neu = planen(alt, b, k);
  neu.erst = alt?.erst || Date.now();
  fortschritt.karten[kid(k)] = neu;
  zaehleTag();
  speichern();
  if (b === 1) sitzung.liste.splice(Math.min(sitzung.liste.length, sitzung.pos + 4), 0, k.nr); // gleich noch einmal
  else sitzung.erledigt++;
  sitzung.pos++;
  sitzung.umgedreht = false;
  karteZeichnen();
}

if (typeof document !== 'undefined') document.addEventListener('keydown', (e) => {
  if (ansicht !== 'karten' || !sitzung || e.target.closest('input, select, textarea')) return;
  if ((e.key === ' ' || e.key === 'Enter') && !sitzung.umgedreht) { e.preventDefault(); umdrehen(); }
  else if (/^[1-4]$/.test(e.key) && sitzung.umgedreht) { e.preventDefault(); bewerten(Number(e.key)); }
});

// ---------- Klausuraufgaben ----------
let aufgabe = null;

// "8,4·10^-4", "8.4e-4", "−50", "0,2" → Zahl
export function zahlLesen(eingabe = '') {
  let t = String(eingabe).trim().replace(/\s/g, '').replace(/[−–]/g, '-').replace(',', '.');
  t = t.replace(/[·x×*]10\^?\{?([-+]?\d+)\}?/i, 'e$1').replace(/^10\^?\{?([-+]?\d+)\}?$/, '1e$1');
  t = t.replace(/[a-zA-ZÅµ/%°]+$/, '');
  const n = Number(t);
  return t === '' || !Number.isFinite(n) ? null : n;
}
export const zahlRichtig = (wert, soll, tol) => wert !== null && Math.abs(wert - soll) <= Math.abs(soll) * tol + 1e-12;

function aufgabenFilterZeichnen() {
  const themen = [...new Set(daten.aufgaben.map((a) => a.thema))];
  $('aufgaben-filter').innerHTML = `<div class="chips">${['', ...themen].map((t) => `<button class="chip${optionen.aufgabenThema === t ? ' on' : ''}" data-thema="${esc(t)}">${t ? esc(t) : 'Alle Themen'}</button>`).join('')}</div>
    <button class="btn" id="zufall">🎲 Zufällige Aufgabe</button>`;
  $('aufgaben-filter').onclick = (e) => {
    const c = e.target.closest('[data-thema]');
    if (c) { optionen.aufgabenThema = c.dataset.thema; optionenSpeichern(); aufgabe = null; aufgabenFilterZeichnen(); aufgabenZeichnen(); }
  };
  $('zufall').onclick = () => zufallsAufgabe();
}

function aufgabenListe() {
  return daten.aufgaben.filter((a) => !optionen.aufgabenThema || a.thema === optionen.aufgabenThema);
}

// Zufall bevorzugt Aufgaben, die noch nie oder zuletzt falsch gelöst wurden
function zufallsAufgabe() {
  const liste = aufgabenListe();
  const gew = liste.map((a) => { const s = fortschritt.aufgaben[a.id]; return !s ? 4 : s.z ? 1 : 3; });
  let r = Math.random() * gew.reduce((x, y) => x + y, 0);
  const i = gew.findIndex((g) => (r -= g) < 0);
  aufgabe = { a: liste[Math.max(0, i)], fertig: false };
  aufgabenZeichnen();
}

function aufgabenZeichnen() {
  statsZeichnen();
  const bereich = $('aufgaben-bereich');
  if (!aufgabe) {
    const liste = aufgabenListe();
    const gruppen = [...new Set(liste.map((a) => a.thema))];
    bereich.innerHTML = gruppen.map((t) => `
      <h3 class="aufgaben-thema">${esc(t)}</h3>
      <div class="aufgaben-liste">${liste.filter((a) => a.thema === t).map((a) => {
        const s = fortschritt.aufgaben[a.id];
        const st = !s ? 'offen' : s.z ? 'richtig' : 'falsch';
        return `<button class="aufgabe-kachel ${st}" data-aufgabe="${a.id}">
          <span class="punkt-status" title="${st}"></span>
          <span class="text">${inline(a.frage.length > 110 ? a.frage.slice(0, 108).replace(/[_^]\{[^}]*$|\*\*[^*]*$/, '') + '…' : a.frage)}</span>
          <span class="mono muted">${esc(a.quelle)} · ${a.typ === 'mc' ? 'Auswahl' : a.typ === 'zahl' ? 'Rechnen' : 'Erklären'}</span>
        </button>`;
      }).join('')}</div>`).join('');
    bereich.onclick = (e) => {
      const b = e.target.closest('[data-aufgabe]');
      if (b) { aufgabe = { a: daten.aufgaben.find((x) => x.id === b.dataset.aufgabe), fertig: false }; aufgabenZeichnen(); }
    };
    return;
  }
  bereich.onclick = null;
  const a = aufgabe.a;
  const s = fortschritt.aufgaben[a.id];
  let eingabe = '';
  if (a.typ === 'mc') eingabe = `<div class="mc">${a.optionen.map((o, i) => `<button class="btn mc-option" data-i="${i}">${inline(o)}</button>`).join('')}</div>`;
  if (a.typ === 'zahl') eingabe = `<form class="zahl-form" id="zahl-form"><input class="search" id="zahl-eingabe" inputmode="decimal" autocomplete="off" placeholder="Ergebnis${a.einheit ? ' in ' + esc(a.einheit) : ''} (z. B. 8,4e-4)"><button class="btn primary">Prüfen</button></form>`;
  if (a.typ === 'offen') eingabe = `<button class="btn primary" id="loesung-zeigen">Lösung zeigen</button>`;
  bereich.innerHTML = `
    <div class="card aufgabe-karte">
      <div class="karte-kopf"><span class="mono muted">${esc(a.thema)} · ${esc(a.quelle)}</span>${s ? `<span class="badge ${s.z ? 'accent' : 'warn'}">${s.r}/${s.v} richtig</span>` : ''}</div>
      <h2 class="karte-frage">${inline(a.frage)}</h2>
      <div id="aufgabe-eingabe">${eingabe}</div>
      <div id="aufgabe-ergebnis"></div>
      <div class="lern-aktionen">
        <button class="btn" id="zur-liste">← Alle Aufgaben</button>
        <button class="btn" id="naechste">Nächste Aufgabe →</button>
      </div>
      <p class="mono muted klein">Passende Karteikarten: ${a.karten.map((n) => `Nr. ${n}`).join(', ')}</p>
    </div>`;
  $('zur-liste').onclick = () => { aufgabe = null; aufgabenZeichnen(); };
  $('naechste').onclick = () => zufallsAufgabe();
  if (a.typ === 'mc') bereich.querySelector('.mc').onclick = (e) => {
    const b = e.target.closest('[data-i]');
    if (!b || aufgabe.fertig) return;
    const ok = Number(b.dataset.i) === a.richtig;
    bereich.querySelectorAll('.mc-option').forEach((x) => {
      x.disabled = true;
      if (Number(x.dataset.i) === a.richtig) x.classList.add('richtig');
    });
    if (!ok) b.classList.add('falsch');
    auswerten(ok);
  };
  if (a.typ === 'zahl') {
    $('zahl-eingabe').focus({ preventScroll: true });
    $('zahl-form').onsubmit = (e) => {
      e.preventDefault();
      if (aufgabe.fertig) return;
      const w = zahlLesen($('zahl-eingabe').value);
      if (w === null) { $('aufgabe-ergebnis').innerHTML = '<p class="hinweis-text">Bitte eine Zahl eingeben (Komma oder Punkt, Zehnerpotenz als e-4 oder ·10^-4).</p>'; return; }
      $('zahl-eingabe').disabled = true;
      auswerten(zahlRichtig(w, a.wert, a.toleranz));
    };
  }
  if (a.typ === 'offen') $('loesung-zeigen').onclick = () => {
    $('aufgabe-eingabe').innerHTML = '';
    $('aufgabe-ergebnis').innerHTML = `<div class="loesung">${formatiere(a.loesung)}</div>
      <div class="selbst" role="group" aria-label="Selbstbewertung"><span class="muted">Gewusst?</span>
        <button class="btn bew b1" data-selbst="0">Nein</button><button class="btn bew b3" data-selbst="1">Ja</button></div>`;
    $('aufgabe-ergebnis').querySelector('.selbst').onclick = (e) => {
      const b = e.target.closest('[data-selbst]');
      if (!b || aufgabe.fertig) return;
      auswerten(b.dataset.selbst === '1', true);
      e.currentTarget.innerHTML = `<span class="${b.dataset.selbst === '1' ? 'ok' : 'nok'}">${b.dataset.selbst === '1' ? '✓ notiert' : '↻ kommt öfter wieder'}</span>`;
    };
  };
}

function auswerten(ok, ohneAnzeige = false) {
  const a = aufgabe.a;
  aufgabe.fertig = true;
  const s = fortschritt.aufgaben[a.id] || { r: 0, v: 0 };
  fortschritt.aufgaben[a.id] = { r: s.r + (ok ? 1 : 0), v: s.v + 1, z: ok ? 1 : 0, t: Date.now() };
  zaehleTag();
  speichern();
  statsZeichnen();
  if (!ohneAnzeige) $('aufgabe-ergebnis').innerHTML = `<p class="${ok ? 'ok' : 'nok'} ergebnis-zeile">${ok ? '✓ Richtig!' : `✗ Leider nicht${a.typ === 'zahl' ? ` – richtig wäre ${inline(String(a.wert).replace('.', ','))}${a.einheit ? ' ' + esc(a.einheit) : ''}` : ''}.`}</p><div class="loesung">${formatiere(a.loesung)}</div>`;
}

// ---------- Fortschritt ----------
function fortschrittZeichnen() {
  statsZeichnen();
  const zeilen = daten.vorlesungen.map((v) => {
    const ks = daten.karten.filter((k) => k.vl === v.nr);
    const gesehen = ks.filter((k) => zustand(k)?.n).length;
    const sicher = ks.filter((k) => sicherheit(zustand(k)) >= 0.5).length;
    const relevant = ks.reduce((n, k) => n + k.neu, 0);
    return `<button class="vl-zeile" data-vl="${v.nr}">
      <span class="vl-name"><b>${v.nr}.</b> ${esc(v.titel)}</span>
      <span class="vl-relevanz" title="Summe der Klausurtreffer (neues Format)">${'●'.repeat(Math.min(5, Math.round(relevant / 6)))}<span class="muted">${'●'.repeat(5 - Math.min(5, Math.round(relevant / 6)))}</span></span>
      <span class="vl-balken"><i class="sicher" style="width:${(100 * sicher) / ks.length}%"></i><i class="gesehen" style="width:${(100 * (gesehen - sicher)) / ks.length}%"></i></span>
      <span class="mono muted">${gesehen}/${ks.length}</span>
    </button>`;
  }).join('');
  let top = daten.karten.filter((k) => rel(k) >= 0.6).sort((a, b) => b.neu - a.neu || b.ges - a.ges);
  if (top.length < 10) top = [...daten.karten].sort((a, b) => b.neu - a.neu || b.ges - a.ges).slice(0, 15);
  const tage = Array.from({ length: 56 }, (_, i) => { const d = Date.now() - (55 - i) * TAG_MS; return { d: tagKey(d), n: fortschritt.tage[tagKey(d)] || 0 }; });
  $('fortschritt-bereich').innerHTML = `
    <div class="grid fortschritt-grid">
      <div class="card">
        <h3>Nach Vorlesung</h3>
        <p class="meta">Punkte = Klausurrelevanz · Balken: <span class="ok">sicher</span> / gesehen</p>
        <div class="vl-liste">${zeilen}</div>
      </div>
      <div class="card">
        <h3>Top-Fragen (am häufigsten geprüft)</h3>
        <div class="top-liste">${top.map((k) => {
          const s = sicherheit(zustand(k));
          return `<div class="top-zeile"><span class="punkt-status ${s >= 0.5 ? 'richtig' : zustand(k)?.n ? 'falsch' : 'offen'}"></span><span class="mono muted">${k.nr}</span><span>${inline(k.kurz)}</span><span class="badge">${k.neu}/${daten.neuesFormat.length}</span></div>`;
        }).join('')}</div>
      </div>
      <div class="card">
        <h3>Lerntage</h3>
        <div class="heatmap">${tage.map((t) => `<i title="${t.d}: ${t.n}" style="--n:${Math.min(1, t.n / 30)}"></i>`).join('')}</div>
        <p class="meta">letzte 8 Wochen · ${tage.reduce((n, t) => n + t.n, 0)} Antworten</p>
        <button class="btn small" id="zuruecksetzen">Fortschritt zurücksetzen …</button>
      </div>
    </div>`;
  $('fortschritt-bereich').querySelector('.vl-liste').onclick = (e) => {
    const b = e.target.closest('[data-vl]');
    if (!b) return;
    optionen.vl = Number(b.dataset.vl); optionen.modus = 'fokus'; optionenSpeichern();
    wechsle('karten');
  };
  $('zuruecksetzen').onclick = () => {
    if (!confirm('Wirklich den gesamten Lernfortschritt (Karteikarten und Aufgaben) auf allen Geräten zurücksetzen?')) return;
    const t = Date.now();
    for (const id of Object.keys(fortschritt.karten)) fortschritt.karten[id] = { i: 0, e: 2.5, n: 0, l: 0, f: 0, t };
    for (const id of Object.keys(fortschritt.aufgaben)) fortschritt.aufgaben[id] = { r: 0, v: 0, z: 0, t };
    speichern();
    fortschrittZeichnen();
  };
}

// ---------- Grundpraktikum II: Versuchs-Quizze ----------
// Fortschritt wie in der Quiz-Engine: Karteikarten 45 %, MC 30 %, Freitext 25 % (mit Lexikon jeweils ×0,85 + 15 %)
export function quizStand(q, S) {
  if (!S) return { gesamt: 0, karten: 0, mc: 0, ft: 0 };
  const karten = new Set(S.known || []).size;
  const mc = Object.entries(S.mc || {}).filter(([i, a]) => q.mcRichtig[i] === a).length;
  const ft = Object.values(S.ft || {}).reduce((s, v) => s + (v === 3 ? 1 : v === 2 ? 0.5 : 0), 0);
  const teile = [[karten / q.karten, 0.45], [q.mc ? mc / q.mc : 0, 0.3], [q.ft ? ft / q.ft : 0, 0.25]];
  if (q.lex) { teile.forEach((t) => (t[1] *= 0.85)); teile.push([(S.lex || []).length / q.lex, 0.15]); }
  const gesamt = teile.reduce((s, [v, w]) => s + v * w, 0) / teile.reduce((s, [, w]) => s + w, 0);
  return { gesamt, karten, mc, ft: Object.keys(S.ft || {}).length, zuletzt: S.last };
}
const GP2_KURZ = { xrd: 'Pulver-XRD', dsc: 'DSC', afm: 'AFM', calphad: 'CALPHAD', metallographie: 'Metallographie Stahl', waermeleitung: 'Wärmeleitung' };
const GP2_ICON = { xrd: '◇', dsc: '∿', afm: '⌁', calphad: '⊿', metallographie: '⬡', waermeleitung: '≋' };
let gp2Liste = null;
let serverQuiz = {};
async function gp2Zeichnen() {
  gp2Liste ||= await fetch('/gp2/index.json', { credentials: 'same-origin' }).then((r) => r.json()).catch(() => []);
  $('gp2-kacheln').innerHTML = gp2Liste.map((q) => {
    const key = `gp2_tracker_${q.quelle}`;
    let roh = null;
    try { roh = localStorage.getItem(key); } catch {}
    const lokalT = (() => { try { return Date.parse(JSON.parse(roh).last) || 0; } catch { return 0; } })();
    if (serverQuiz[key]?.t > lokalT) roh = serverQuiz[key].d;
    let S = null;
    try { S = roh ? JSON.parse(roh) : null; } catch {}
    const st = quizStand(q, S);
    const pct = Math.round(st.gesamt * 100);
    return `<a class="gp2-kachel" href="/gp2/${q.id}">
      <span class="gp2-icon" aria-hidden="true">${GP2_ICON[q.id] || '◆'}</span>
      <span class="gp2-titel"><b>${esc(GP2_KURZ[q.id] || q.titel)}</b><small>${esc(q.titel)}</small></span>
      <span class="gp2-pct">${pct} %</span>
      <span class="balken"><i style="width:${pct}%"></i></span>
      <span class="gp2-zahlen mono muted">${st.karten}/${q.karten} Karten · ${st.mc}/${q.mc} MC · ${st.ft}/${q.ft} Freitext${q.lex ? ` · ${(S?.lex || []).length}/${q.lex} Lexikon` : ''}</span>
      ${st.zuletzt ? `<span class="gp2-zuletzt muted">zuletzt ${new Date(st.zuletzt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}</span>` : ''}
    </a>`;
  }).join('');
}


// ---------- Fächer, Reiter, Übersicht ----------
let fachAktiv = 'mw3';
// Alle Fächer mit gleichem Gerüst: Kürzel wie in kurse.json, simKurs wie in sims.json
const FAECHER = {
  mw3: { name: 'Materialwissenschaft III', kuerzel: 'MW3', simKurs: 'mawi-3' },
  am: { name: '3D-Druck und Additive Fertigung', kuerzel: '3D', simKurs: null },
  gp2: { name: 'Grundpraktikum II', kuerzel: 'Gp', simKurs: null,
    text: 'Karteikarten, Multiple Choice, Freitext, Formeln und Begriffe zu jedem Versuch – zur Vorbereitung aufs Kolloquium.' },
  tm: { name: 'Technische Mechanik', kuerzel: 'TM', simKurs: 'tm' },
  m3: { name: 'Mathematik III', kuerzel: 'M3', simKurs: 'mathe-3' },
  me: { name: 'Methoden der Materialwissenschaft', kuerzel: 'Me', simKurs: 'methoden-mawi', uebungen: '/data/me-uebungen.json',
    text: 'Musterlösungen zu allen Übungsblättern und interaktive Simulationen – Characterization Methods in Materials Science (Prof. Kübel).' },
  mw5: { name: 'Materialwissenschaft V', kuerzel: 'MW5', simKurs: 'mawi-5' },
};
const REITER = ['uebersicht', 'karten', 'aufgaben', 'quiz', 'uebungen', 'sims', 'fortschritt'];
const FACH_VON = Object.fromEntries(Object.entries(FAECHER).filter(([, f]) => f.simKurs).map(([id, f]) => [f.simKurs, id]));
let sims = null; // public/data/sims.json
let simKarten = {}; // Karteikarte → Simulation
let erlaubteKurse = null; // null = alle (z. B. Eddi), sonst Kürzel aus dem Konto
const hat = (kz) => !erlaubteKurse || erlaubteKurse.includes(kz);
const simsFuer = (kurs) => (kurs ? (sims?.simulations || []).filter((x) => !x.geplant && (x.course === kurs || (x.alsoIn || []).includes(kurs))) : []);
const zuletzt = () => { try { return JSON.parse(localStorage.getItem('mawi-sim-zuletzt') || '[]'); } catch { return []; } };

function reiterFuer(f) {
  const r = [];
  if (DECKS[f]) r.push('uebersicht', 'karten');
  if (DECKS[f] && deckCache[f]?.aufgaben?.length) r.push('aufgaben');
  if (f === 'gp2') r.push('quiz');
  if (FAECHER[f].uebungen) r.push('uebungen');
  if (simsFuer(FAECHER[f].simKurs).length) r.push('sims');
  if (DECKS[f]) r.push('fortschritt');
  return r;
}

// „Technische Mechanik · Kap. 2, 4 · Lager, Schnittgrößen“ → { kap: 'Kap. 2, 4', thema: 'Lager, Schnittgrößen' }
function refsTeile(refs = '') {
  const t = refs.split(' · ').slice(1);
  return { kap: t.length > 1 ? t[0] : '', thema: t.length ? t[t.length - 1] : refs };
}
function simKachel(x, { von = '', modus = null, mitFach = false } = {}) {
  const { kap, thema } = refsTeile(x.refs);
  const zul = zuletzt()[0]?.s === x.slug;
  const href = `/lernen/sim/${esc(x.slug)}${von ? `?von=${von}` : ''}${modus ? `#${esc(modus.id)}` : ''}`;
  return `<a class="sim-kachel" href="${href}">
    <span class="sim-bild" aria-hidden="true"><img src="/img/sims/${esc(x.slug)}.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()"><span class="sim-initial">${esc(x.title.slice(0, 2))}</span></span>
    <span class="sim-text">
      <b>${esc(x.title)}</b>
      <small>${esc(thema)}</small>
      <span class="sim-meta">${mitFach ? `<span class="badge">${esc(sims.courses?.[x.course] || '')}</span>` : ''}${kap ? `<span class="mono muted">${esc(kap)}</span>` : ''}${modus ? `<span class="badge accent">→ ${esc(modus.name)}</span>` : x.modes?.length > 1 ? `<span class="mono muted">${x.modes.length} Modi</span>` : ''}${zul ? '<span class="badge accent">zuletzt geöffnet</span>' : ''}</span>
    </span>
  </a>`;
}
function simsZeichnen() {
  const liste = simsFuer(FAECHER[fachAktiv].simKurs);
  $('sims-bereich').innerHTML = liste.length ? liste.map((x) => simKachel(x, { von: fachAktiv })).join('') : '<div class="empty">Für dieses Fach gibt es noch keine Simulationen.</div>';
}

// Suche oben rechts: über alle eigenen Fächer, Titel, Themen und Modi
function simSuche() {
  const q = $('sim-suche').value.trim().toLowerCase();
  const box = $('sim-treffer');
  if (!q) { box.hidden = true; $('sim-suche').setAttribute('aria-expanded', 'false'); return; }
  const passt = (t = '') => t.toLowerCase().includes(q);
  const treffer = (sims?.simulations || []).filter((x) => !x.geplant && hat(sims.kursKuerzel?.[x.course]))
    .map((x) => ({ x, modus: passt(x.title) || passt(x.refs) ? null : (x.modes || []).find((m) => passt(m.name) || passt(m.ref)) }))
    .filter(({ x, modus }) => modus || passt(x.title) || passt(x.refs)).slice(0, 8);
  box.innerHTML = treffer.length ? treffer.map(({ x, modus }) => {
    const von = FACH_VON[x.course] || '';
    return `<a role="option" href="/lernen/sim/${esc(x.slug)}${von ? `?von=${von}` : ''}${modus ? `#${esc(modus.id)}` : ''}">
      <img src="/img/sims/${esc(x.slug)}.jpg" alt="" loading="lazy" onerror="this.remove()">
      <span><b>${esc(x.title)}</b><small>${esc(sims.courses?.[x.course] || '')}${modus ? ` · ${esc(modus.name)}` : ''}</small></span>
    </a>`;
  }).join('') : `<div class="sim-treffer-leer">Keine Simulation zu „${esc(q)}“</div>`;
  box.hidden = false;
  $('sim-suche').setAttribute('aria-expanded', 'true');
}

function uebersichtZeichnen() {
  statsZeichnen();
  const st = statistik();
  const jetzt = Date.now();
  const ungesehen = daten.karten.filter((k) => !zustand(k)?.n).length;
  const neuFrei = Math.min(ungesehen, Math.max(0, optionen.neuProTag - st.neuHeute));
  const offen = st.faellig + neuFrei;
  // schwächste Vorlesung unter den klausurrelevanten
  const vl = daten.vorlesungen.map((v) => {
    const ks = daten.karten.filter((k) => k.vl === v.nr);
    return { v, n: ks.length, sicher: ks.filter((k) => sicherheit(zustand(k)) >= 0.5).length, rel: ks.reduce((n, k) => n + k.neu, 0) };
  }).filter((x) => x.n && x.rel).sort((a, b) => a.sicher / a.n - b.sicher / b.n || b.rel - a.rel)[0];
  const simListe = simsFuer(FAECHER[fachAktiv].simKurs);
  const z = zuletzt().map((e) => ({ e, x: simListe.find((y) => y.slug === e.s) })).find((y) => y.x);
  const aufg = daten.aufgaben || [];
  const richtig = aufg.filter((x) => fortschritt.aufgaben[x.id]?.z).length;
  const naechste = daten.karten.map(zustand).filter((s) => s?.n && s.f > jetzt).sort((a, b) => a.f - b.f)[0];
  $('uebersicht-bereich').innerHTML = `
    <div class="ue-karte haupt">
      <span class="label">Heute</span>
      <h3>${offen ? `${offen} Karten warten` : 'Für heute alles erledigt'}</h3>
      <p class="muted">${offen ? `${st.faellig} Wiederholungen · ${neuFrei} neue` : naechste ? `Nächste Wiederholung ${new Date(naechste.f).toLocaleString('de-DE', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}` : 'Starte mit den ersten Karten.'}</p>
      <button class="btn primary" data-geh="karten">${offen ? 'Weiterlernen →' : 'Trotzdem üben'}</button>
    </div>
    ${vl ? `<div class="ue-karte">
      <span class="label">Größte Lücke</span>
      <h3>${esc(deck.einheit)} ${vl.v.nr}: ${esc(vl.v.titel)}</h3>
      <p class="muted">${vl.sicher} von ${vl.n} Karten sicher</p>
      <button class="btn" data-vl="${vl.v.nr}">Gezielt üben</button>
    </div>` : ''}
    ${aufg.length ? `<div class="ue-karte">
      <span class="label">Klausuraufgaben</span>
      <h3>${richtig} / ${aufg.length} richtig</h3>
      <p class="muted">Rechenaufgaben aus Altklausuren mit Lösungsweg</p>
      <button class="btn" data-geh="aufgaben">Aufgabe üben</button>
    </div>` : ''}
    ${simListe.length ? `<div class="ue-karte">
      <span class="label">Simulationen</span>
      <h3>${z ? esc(z.x.title) : `${simListe.length} interaktive Simulationen`}</h3>
      <p class="muted">${z ? 'zuletzt geöffnet' : simListe.map((x) => x.title).slice(0, 3).join(' · ')}</p>
      ${z ? `<a class="btn" href="/lernen/sim/${esc(z.x.slug)}?von=${fachAktiv}${z.e.m ? '#' + esc(z.e.m) : ''}">Weitermachen</a> ` : ''}<button class="btn" data-geh="sims">Alle ansehen</button>
    </div>` : ''}`;
  $('uebersicht-bereich').onclick = (e) => {
    const b = e.target.closest('[data-geh], [data-vl]');
    if (!b) return;
    if (b.dataset.vl) { optionen.vl = Number(b.dataset.vl); optionen.modus = 'fokus'; optionenSpeichern(); }
    wechsle(b.dataset.geh || 'karten');
  };
}

// ---------- Übungen mit Musterlösungen (Methoden der MaWi) ----------
const uebungCache = {};
const cloudLink = (pfad) => '/files/cloud/' + pfad.split('/').map(encodeURIComponent).join('/');
async function uebungenZeichnen() {
  const f = FAECHER[fachAktiv];
  const bereich = $('uebungen-bereich');
  if (!uebungCache[fachAktiv]) {
    bereich.innerHTML = '<div class="skelett"></div>';
    uebungCache[fachAktiv] = await fetch(f.uebungen, { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  }
  const d = uebungCache[fachAktiv];
  if (!d) { bereich.innerHTML = '<div class="empty">Musterlösungen konnten nicht geladen werden.</div>'; return; }
  const simTitel = (slug) => (sims?.simulations || []).find((x) => x.slug === slug && !x.geplant)?.title;
  const datumKurz = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  const liste = [...d.uebungen].sort((a, b) => b.nr - a.nr); // neueste oben
  bereich.innerHTML = `
    <div class="ue-kopfzeile"><p class="muted">${esc(d._hinweis || '')}</p><button class="btn small" id="ue-alle">Alle Lösungen aufklappen</button></div>
    ${liste.map((u, i) => `<details class="uebung"${i === 0 ? ' open' : ''}>
      <summary><span class="ue-nr">${u.nr}</span><span class="ue-titel"><b>${esc(u.titel)}</b><small>${datumKurz(u.datum)} · ${u.fragen.length} Fragen · ${esc(u.thema || '')}</small></span></summary>
      <div class="ue-links">
        <a class="btn small" href="${cloudLink(u.blatt)}" target="_blank" rel="noopener">📄 Übungsblatt</a>
        <a class="btn small" href="${cloudLink(u.vorlesung)}" target="_blank" rel="noopener">📘 Vorlesung</a>
        ${u.vorlesung2 ? `<a class="btn small" href="${cloudLink(u.vorlesung2)}" target="_blank" rel="noopener">📘 Vorlesung 2</a>` : ''}
        ${u.sim && simTitel(u.sim) ? `<a class="btn small" href="/lernen/sim/${esc(u.sim)}?von=${fachAktiv}">▶ ${esc(simTitel(u.sim))}</a>` : ''}
      </div>
      <ol class="ue-fragen">${u.fragen.map((q) => `<li>
        <details class="ue-frage"><summary><span class="mono muted">Q${q.nr}</span> ${inline(q.frage)}</summary>
          <div class="ue-loesung karte-antwort">${formatiere(q.antwort)}</div>
        </details></li>`).join('')}</ol>
    </details>`).join('')}`;
  $('ue-alle').onclick = (e) => {
    const auf = e.target.dataset.auf !== '1';
    bereich.querySelectorAll('details').forEach((x) => (x.open = auf));
    e.target.dataset.auf = auf ? '1' : '0';
    e.target.textContent = auf ? 'Alle zuklappen' : 'Alle Lösungen aufklappen';
  };
}

async function fach(neu, ansichtWunsch) {
  if (!FAECHER[neu]) neu = 'mw3';
  fachAktiv = neu;
  const f = FAECHER[neu];
  document.querySelectorAll('#fach-wahl .fach').forEach((b) => {
    const an = b.dataset.fach === neu;
    b.classList.toggle('on', an);
    b.setAttribute('aria-selected', an);
    if (an) b.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  });
  if (DECKS[neu] && deck !== DECKS[neu]) {
    deck = DECKS[neu];
    deckCache[neu] ||= await fetch(deck.datei, { credentials: 'same-origin' }).then((r) => r.json());
    daten = deckCache[neu];
    const n = daten.neuesFormat.length;
    for (const k of daten.karten) k.rel = k.neu / n;
    optionen.vl = 0;
    aufgabe = null;
  }
  $('fach-eyebrow').textContent = 'Lernen';
  $('fach-titel').textContent = f.name;
  const nSims = simsFuer(f.simKurs).length;
  $('fach-text').textContent = DECKS[neu] ? deck.text : f.text || `${nSims} interaktive ${nSims === 1 ? 'Simulation' : 'Simulationen'} zu Vorlesung und Übung – ein Modus-Chip in der Simulation springt direkt zum Thema.`;
  $('lern-stats').hidden = !DECKS[neu];
  $('lern-hinweis').textContent = DECKS[neu] ? daten.hinweis || '' : '';
  const reiter = reiterFuer(neu);
  document.querySelectorAll('#lern-tabs .tab').forEach((t) => (t.hidden = !reiter.includes(t.dataset.ansicht)));
  $('lern-tabs').hidden = reiter.length < 2;
  wechsle(reiter.includes(ansichtWunsch) ? ansichtWunsch : reiter[0]);
}

function wechsle(neu) {
  ansicht = neu;
  document.querySelectorAll('#lern-tabs .tab').forEach((t) => { t.classList.toggle('on', t.dataset.ansicht === neu); t.setAttribute('aria-selected', t.dataset.ansicht === neu); });
  for (const a of REITER) $(`ansicht-${a}`).hidden = a !== neu;
  const standard = reiterFuer(fachAktiv)[0];
  history.replaceState(null, '', location.pathname + location.search + (fachAktiv === 'mw3' && neu === standard ? '' : `#${fachAktiv}${neu === standard ? '' : '-' + neu}`));
  if (neu === 'uebersicht') uebersichtZeichnen();
  if (neu === 'karten') { filterZeichnen(); sitzungStarten(); }
  if (neu === 'aufgaben') { aufgabenFilterZeichnen(); aufgabenZeichnen(); }
  if (neu === 'quiz') gp2Zeichnen();
  if (neu === 'uebungen') uebungenZeichnen();
  if (neu === 'sims') simsZeichnen();
  if (neu === 'fortschritt') fortschrittZeichnen();
}

// Karteikarte → passende Simulation (nur wenn es die Datei schon gibt)
function simLink(k) {
  const ziel = simKarten[fachAktiv]?.[String(k.nr)];
  if (!ziel) return '';
  const [slug, modus] = ziel.split('#');
  const x = (sims?.simulations || []).find((y) => y.slug === slug);
  if (!x || x.geplant) return '';
  const m = (x.modes || []).find((y) => y.id === modus);
  return `<a class="btn small sim-link" href="/lernen/sim/${esc(slug)}?von=${fachAktiv}${modus ? '#' + esc(modus) : ''}">→ In Simulation öffnen <span class="muted">${esc(x.title)}${m ? ' · ' + esc(m.name) : ''}</span></a>`;
}

async function start() {
  const [d, server, me, simDaten, simKartenDaten] = await Promise.all([
    fetch(DECKS.mw3.datei, { credentials: 'same-origin' }).then((r) => (r.status === 401 ? (location.href = '/login?next=/lernen') : r.json())),
    fetch('/api/lernen', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('/api/me', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('/data/sims.json', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('/data/sim-karten.json', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
  ]);
  sims = simDaten;
  simKarten = simKartenDaten || {};
  deckCache.mw3 = daten = d;
  for (const k of daten.karten) k.rel = k.neu / daten.neuesFormat.length;
  if (server?.fortschritt) fortschritt = mischen(fortschritt, server.fortschritt);
  serverQuiz = server?.fortschritt?.quiz || {};
  kontoSpeicher = server ? !!server.gespeichert : false;
  if (server?.nutzer && $('hallo')) $('hallo').textContent = `Hallo ${server.nutzer}`;
  try { localStorage.setItem(CACHE, JSON.stringify(fortschritt)); } catch {}
  // Gerätestand, der noch nicht im Konto ist, gleich hochladen
  if (kontoSpeicher && Object.keys(fortschritt.karten).length + Object.keys(fortschritt.aufgaben).length) { ungesendet = true; senden(); }
  status();
  // Fächer nur zeigen, wenn der Kurs zum Konto gehört (Eddi: alle)
  erlaubteKurse = Array.isArray(me?.kurse) ? me.kurse : null;
  const sichtbar = (f) => hat(FAECHER[f].kuerzel) && (DECKS[f] || f === 'gp2' || simsFuer(FAECHER[f].simKurs).length);
  document.querySelectorAll('#fach-wahl .fach').forEach((b) => {
    const f = b.dataset.fach;
    b.hidden = !sichtbar(f);
    b.title = FAECHER[f].name;
    const n = simsFuer(FAECHER[f].simKurs).length;
    if (!DECKS[f] && n) b.querySelector('small').textContent = `${n} ${n === 1 ? 'Simulation' : 'Simulationen'}`;
  });
  $('lern-tabs').onclick = (e) => { const t = e.target.closest('[data-ansicht]'); if (t) wechsle(t.dataset.ansicht); };
  $('fach-wahl').onclick = (e) => { const b = e.target.closest('[data-fach]'); if (b) { nurSim = null; fach(b.dataset.fach); } };
  // Suche nur, wenn das Konto überhaupt Simulationen hat
  document.querySelector('.sim-suche').hidden = !(sims?.simulations || []).some((x) => !x.geplant && hat(sims.kursKuerzel?.[x.course]));
  $('sim-suche').oninput = simSuche;
  $('sim-suche').onkeydown = (e) => {
    if (e.key === 'Escape') { e.target.value = ''; simSuche(); }
    if (e.key === 'Enter') { const a = $('sim-treffer').querySelector('a'); if (a) location.href = a.href; }
    if (e.key === 'ArrowDown') { e.preventDefault(); $('sim-treffer').querySelector('a')?.focus(); }
  };
  $('sim-treffer').onkeydown = (e) => {
    const a = document.activeElement;
    if (e.key === 'ArrowDown') { e.preventDefault(); a.nextElementSibling?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (a.previousElementSibling || $('sim-suche')).focus(); }
    if (e.key === 'Escape') $('sim-suche').focus();
  };
  document.addEventListener('click', (e) => { if (!e.target.closest('.sim-suche')) $('sim-treffer').hidden = true; });
  $('sim-suche').onfocus = () => $('sim-suche').value && simSuche();
  // Adresse: #<fach> oder #<fach>-<reiter>; alt: #aufgaben, #fortschritt (MaWi III)
  const ausAdresse = () => {
    let [anker, reiter] = location.hash.slice(1).split('-');
    if (REITER.includes(anker)) [anker, reiter] = ['mw3', anker];
    nurSim = new URLSearchParams(location.search).get('sim');
    if (nurSim && !reiter) reiter = 'karten';
    const erstes = Object.keys(FAECHER).find(sichtbar) || 'mw3';
    const ziel = FAECHER[anker] && sichtbar(anker) ? anker : sichtbar('mw3') ? 'mw3' : erstes;
    fach(ziel, reiter);
  };
  addEventListener('hashchange', ausAdresse);
  ausAdresse();
}

if (typeof document !== 'undefined' && $('lern-tabs')) start();
