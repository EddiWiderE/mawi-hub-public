// Lernfortschritt je Konto (Karteikarten + Klausuraufgaben). Mehrere Geräte schreiben,
// deshalb wird pro Karte/Aufgabe zusammengeführt: der Eintrag mit dem neueren Zeitstempel t gewinnt.

const KARTE = /^[A-Z][A-Za-z0-9]{0,7}-\d{1,4}$/; // z. B. "MW3-13"
const AUFGABE = /^[a-z0-9-]{1,48}$/;
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const QUIZ = /^gp2_tracker_[a-z0-9_-]{1,40}$/; // Speicherstand der GP-II-Quizze (JSON-Text)
const zahl = (x, min, max) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : undefined);

function eintrag(e, felder) {
  if (!e || typeof e !== 'object') return null;
  const out = {};
  for (const [k, [min, max]] of Object.entries(felder)) {
    const v = zahl(e[k], min, max);
    if (v !== undefined) out[k] = v;
  }
  return out.t ? out : null;
}

const KARTEN_FELDER = { i: [0, 3650], e: [1.3, 3], f: [0, 9e15], n: [0, 1e5], l: [0, 1e5], s: [1, 4], erst: [0, 9e15], t: [1, 9e15] };
const AUFGABEN_FELDER = { r: [0, 1e5], v: [0, 1e5], z: [0, 1], t: [1, 9e15] };

export function pruefeFortschritt(p = {}) {
  const out = { karten: {}, aufgaben: {}, tage: {}, quiz: {} };
  for (const [id, e] of Object.entries(p.karten || {}).slice(0, 5000)) {
    const x = KARTE.test(id) && eintrag(e, KARTEN_FELDER);
    if (x) out.karten[id] = x;
  }
  for (const [id, e] of Object.entries(p.aufgaben || {}).slice(0, 2000)) {
    const x = AUFGABE.test(id) && eintrag(e, AUFGABEN_FELDER);
    if (x) out.aufgaben[id] = x;
  }
  for (const [id, e] of Object.entries(p.quiz || {}).slice(0, 50)) {
    if (!QUIZ.test(id) || typeof e?.d !== 'string' || e.d.length > 60_000 || zahl(e.t, 1, 9e15) === undefined) continue;
    try { if (typeof JSON.parse(e.d) !== 'object') continue; } catch { continue; }
    out.quiz[id] = { d: e.d, t: e.t };
  }
  const tage = Object.entries(p.tage || {}).filter(([d, n]) => TAG.test(d) && zahl(n, 0, 1e5) !== undefined).sort().slice(-370);
  for (const [d, n] of tage) out.tage[d] = Math.round(n);
  return out;
}

export function mischen(alt = {}, neu = {}) {
  const out = { karten: { ...(alt.karten || {}) }, aufgaben: { ...(alt.aufgaben || {}) }, tage: { ...(alt.tage || {}) }, quiz: { ...(alt.quiz || {}) } };
  for (const art of ['karten', 'aufgaben', 'quiz']) {
    for (const [id, e] of Object.entries(neu[art] || {})) {
      if (!out[art][id] || e.t >= out[art][id].t) out[art][id] = e;
    }
  }
  for (const [d, n] of Object.entries(neu.tage || {})) out.tage[d] = Math.max(n, out.tage[d] || 0);
  return out;
}
