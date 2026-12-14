// Alle Räume aus der öffentlichen TUCaN-Raumsuche (ohne Login) → public/data/raeume.json
//   node scripts/raeume-tucan.mjs
// Je Gebäude eine Suche, eine Anfrage pro Sekunde. Enthält alle Räume, die TUCaN verwaltet
// (Hörsäle, Seminarräume, Labore, PC-Pools …), keine Büros.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { raeumeIn, raumSchluessel } from '../public/js/raum.js';


const BASIS = 'https://www.tucan.tu-darmstadt.de';
const START = `${BASIS}/scripts/mgrqispi.dll?APPNAME=CampusNet&PRGNAME=EXTERNALPAGES&ARGUMENTS=-N000000000000001,-N000344,-Awelcome`;
const kopf = { 'user-agent': 'Mozilla/5.0 (compatible; MawiHub/1.0; Lerngruppe MaWi TU Darmstadt)', 'accept-language': 'de' };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const zelle = (c) => c.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

async function holen(url, opt = {}) {
  const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(60000), ...opt, headers: { ...kopf, ...(opt.headers || {}) } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return { url: r.url, html: await r.text() };
}
const link = (html, base, re) => {
  for (const m of html.matchAll(/<a\b[^>]*href="([^"#]+)"[^>]*>([\s\S]{0,200}?)<\/a>/g)) if (re.test(zelle(m[2]))) return new URL(m[1].replace(/&amp;/g, '&'), base).toString();
  return null;
};

// TUCaN-Gebäudename „L201“ → TU-Kürzel „L2|01“
export const tucanRef = (name = '') => { const m = name.trim().match(/^([A-Z])(\d)(\d{2})$/); return m ? `${m[1]}${m[2]}|${m[3]}` : null; };

// „S208/171 - ggf. Baulärm - keine Prüfungen“ → „171“, „L101/24K“ → „24K“, „L402/Foyer_73.1“ → „Foyer_73.1“
export const raumAus = (tucan = '') => {
  const teil = tucan.includes('/') ? tucan.slice(tucan.indexOf('/') + 1) : '';
  return teil.split(/\s+-\s+|\s*\(/)[0].trim() || null;
};

// Ergebnistabelle der Raumsuche → Räume
export function parseErgebnis(html, base = BASIS) {
  const out = [];
  for (const tr of html.match(/<tr[\s\S]*?<\/tr>/gi) || []) {
    const zellen = tr.match(/<td[\s\S]*?<\/td>/gi) || [];
    if (zellen.length < 5) continue;
    const t = zellen.map(zelle);
    const gr = t.find((x) => /\|/.test(x) && /[A-Z]/.test(x));
    if (!gr) continue;
    const [geb, raum] = gr.split('|').map((x) => x.trim());
    if (!raum) continue;
    const i = t.indexOf(gr);
    const termine = (tr.match(/href="([^"]*PRGNAME=SCHEDULER[^"]*)"/i) || [])[1];
    // Plätze = erste reine Zahl nach der Raumspalte, davor der Raumtyp, dazwischen ggf. eine Beschreibung
    const iz = t.findIndex((x, k) => k > i && /^\d+$/.test(x));
    const ende = iz > 0 ? iz : t.findIndex((x, k) => k > i && /^Termine$/i.test(x));
    const mitte = t.slice(i + 1, ende > 0 ? ende : i + 2).filter(Boolean);
    out.push({
      tucan: raum,
      gebaeude: tucanRef(geb) || geb,
      gelaende: t[i - 1] || undefined,
      typ: mitte.at(-1) || undefined,
      name: mitte.length > 1 ? mitte.slice(0, -1).join(' · ') : undefined,
      plaetze: iz > 0 && Number(t[iz]) > 0 ? Number(t[iz]) : undefined,
      // Datum aus dem Link entfernen, damit der Link immer die aktuelle Woche zeigt
      termine: termine ? new URL(termine.replace(/&amp;/g, '&').replace(/-A\d{2}\.\d{2}\.\d{4}/, '-A'), base).toString() : undefined,
    });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const pfad = join(root, 'public', 'data', 'raeume.json');
  let s = await holen(START);
  s = await holen(link(s.html, s.url, /vorlesungsverzeichnis/i));
  s = await holen(link(s.html, s.url, /^raumsuche$/i));
  const form = s.html.match(/<form\b[^>]*id="findroom"[\s\S]*?<\/form>/i)?.[0];
  if (!form) { console.log('::error::Raumsuche-Formular nicht gefunden'); process.exit(1); }
  const versteckt = new URLSearchParams();
  for (const m of form.matchAll(/<input\b[^>]*type="hidden"[^>]*>/gi)) {
    const name = (m[0].match(/name="([^"]+)"/) || [])[1];
    if (name) versteckt.set(name, (m[0].match(/value="([^"]*)"/) || [])[1] || '');
  }
  const gebaeudeListe = [...(form.match(/<select[^>]*name="building"[^>]*>([\s\S]*?)<\/select>/i)?.[1] || '').matchAll(/<option[^>]*value="(\d+)"[^>]*>([^<]*)/gi)]
    .map((m) => ({ id: m[1], name: zelle(m[2]) })).filter((g) => g.id !== '0');
  console.log(`${gebaeudeListe.length} Gebäude in TUCaN`);

  const raeume = {};
  let fehler = 0;
  for (const g of gebaeudeListe) {
    const daten = new URLSearchParams(versteckt);
    Object.entries({ room_site: '0', building: g.id, room_type: '0', faculty: '0', appointment_type: 'S', seats_from: '', seats_to: '', area_from: '', area_to: '', date_from: '', date_to: '', time_from: '', time_to: '', duration: '', campusnet_submit: 'Suche' })
      .forEach(([k, v]) => daten.set(k, v));
    try {
      const e = await holen(`${BASIS}/scripts/mgrqispi.dll`, { method: 'POST', body: daten, headers: { 'content-type': 'application/x-www-form-urlencoded', referer: s.url } });
      const liste = parseErgebnis(e.html, e.url);
      for (const r of liste) {
        const raum = raumAus(r.tucan);
        const [p] = raeumeIn(r.tucan);
        const key = raum ? `${r.gebaeude} ${raum}` : p ? raumSchluessel(p) : `${r.gebaeude} ${r.tucan}`;
        raeume[key] = { ...r, raum: raum || p?.raum };
      }
      console.log(`  ${g.name.padEnd(14)} ${liste.length} Räume`);
    } catch (err) { fehler++; console.log(`  ${g.name}: ${err.message}`); }
    await pause(1000);
  }
  const anzahl = Object.keys(raeume).length;
  console.log(`Räume gesamt: ${anzahl}, Fehler: ${fehler}`);
  const alt = existsSync(pfad) ? Object.keys(JSON.parse(readFileSync(pfad, 'utf8')).raeume || {}).length : 0;
  // Sicherheitsnetz: nicht mit einem halben Ergebnis überschreiben
  if (anzahl < 50 || anzahl < alt * 0.7) { console.log(`::error::Nur ${anzahl} Räume (vorher ${alt}) – raeume.json bleibt unverändert`); process.exit(1); }
  const sortiert = Object.fromEntries(Object.entries(raeume).sort(([a], [b]) => a.localeCompare(b, 'de', { numeric: true })));
  writeFileSync(pfad, JSON.stringify({ _quelle: 'TUCaN-Raumsuche (öffentlich, ohne Login)', aktualisiert: new Date().toISOString(), raeume: sortiert }) + '\n');
}
