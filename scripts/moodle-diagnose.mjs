// Diagnose (lädt nichts herunter, ändert nichts): Welche Moodle-Kurse und -Inhalte gibt es,
// und was würde der Sync davon übernehmen? Ergebnis als Text im Log und als JSON-Datei.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMoodle } from '../lib/moodle.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const config = JSON.parse(readFileSync(join(root, 'sync.config.json'), 'utf8'));
const moodle = createMoodle({ url: config.moodleUrl, token: process.env.MOODLE_TOKEN });
const typen = new Set(config.dateitypen.map((t) => t.toLowerCase()));
const maxBytes = config.maxDateiMB * 1e6;
const konfiguriert = new Map(config.kurse.map((k) => [Number(k.moodleId), k]));
const ext = (n = '') => (n.includes('.') ? n.split('.').pop().toLowerCase() : '(ohne)');
const PLUGINFILE = /pluginfile\.php\/[^"'\s<>]+/g;

const info = await moodle.siteInfo();
const alle = await moodle.courses(info.userid);
const jetzt = Date.now() / 1000;
// aktuelle Kurse: laufen noch oder haben kein Enddatum und wurden in den letzten 120 Tagen gestartet
const aktuell = alle.filter((c) => konfiguriert.has(c.id) || (c.enddate ? c.enddate > jetzt : c.startdate > jetzt - 120 * 86400));
console.log(`Eingeschrieben in ${alle.length} Kurse, davon ${aktuell.length} aktuell:\n`);
for (const c of alle.sort((a, b) => (b.startdate || 0) - (a.startdate || 0)))
  console.log(`  ${aktuell.includes(c) ? '●' : '·'} ${String(c.id).padEnd(7)} ${konfiguriert.has(c.id) ? '[SYNC] ' : '       '}${c.fullname}  (Start ${c.startdate ? new Date(c.startdate * 1000).toISOString().slice(0, 10) : '-'})`);

const bericht = [];
for (const c of aktuell) {
  const k = { id: c.id, name: c.fullname, sync: konfiguriert.has(c.id), dateien: 0, wuerde: 0, gruende: {}, module: {}, beispiele: {} };
  const grund = (g, beispiel) => {
    k.gruende[g] = (k.gruende[g] || 0) + 1;
    (k.beispiele[g] ||= []).length < 6 && k.beispiele[g].push(beispiel);
  };
  let sektionen;
  try { sektionen = await moodle.contents(c.id); } catch (e) { k.fehler = e.message; bericht.push(k); continue; }
  for (const s of sektionen) {
    for (const link of (s.summary || '').match(PLUGINFILE) || []) grund('Datei im Abschnittstext verlinkt (nicht unterstützt)', `${s.name}: ${decodeURIComponent(link.split('/').pop())}`);
    for (const m of s.modules || []) {
      k.module[m.modname] = (k.module[m.modname] || 0) + 1;
      const dateien = (m.contents || []).filter((x) => x.type === 'file');
      for (const link of (m.description || '').match(PLUGINFILE) || []) grund(`Datei in Beschreibung (${m.modname}) verlinkt`, `${m.name}: ${decodeURIComponent(link.split('/').pop())}`);
      if (!['resource', 'folder'].includes(m.modname)) {
        if (dateien.length) for (const d of dateien) { k.dateien++; grund(`Aktivitätstyp "${m.modname}" wird nicht gelesen`, `${m.name}: ${d.filename}`); }
        else if (!['url', 'label', 'forum', 'assign'].includes(m.modname)) grund(`Aktivitätstyp "${m.modname}" (ohne Dateien)`, m.name);
        continue;
      }
      if (m.uservisible === false) { grund('für dich nicht sichtbar / gesperrt', `${m.name}${m.availabilityinfo ? ' – ' + m.availabilityinfo.replace(/<[^>]+>/g, '').slice(0, 80) : ''}`); continue; }
      if (!dateien.length) grund('Material ohne Dateiinhalt (evtl. Rechte/Token)', m.name);
      for (const d of dateien) {
        k.dateien++;
        if (!typen.has(ext(d.filename))) grund(`Dateityp .${ext(d.filename)} nicht freigegeben`, d.filename);
        else if (d.filesize > maxBytes) grund(`größer als ${config.maxDateiMB} MB`, `${d.filename} (${Math.round(d.filesize / 1e6)} MB)`);
        else k.wuerde++;
      }
    }
  }
  if (!k.sync) k.gruende['Kurs ist nicht in sync.config.json eingetragen'] = k.dateien;
  bericht.push(k);
}

console.log('\n================ Bericht je Kurs ================');
for (const k of bericht) {
  console.log(`\n■ ${k.name} (${k.id}) ${k.sync ? '– wird synchronisiert' : '– NICHT im Sync'}`);
  if (k.fehler) { console.log(`  Fehler: ${k.fehler}`); continue; }
  console.log(`  Dateien in Material/Ordnern: ${k.dateien}, davon würde der Sync laden: ${k.wuerde}`);
  console.log(`  Aktivitäten: ${Object.entries(k.module).map(([t, n]) => `${t}×${n}`).join(', ')}`);
  for (const [g, n] of Object.entries(k.gruende)) {
    console.log(`  – ${g}: ${n}`);
    for (const b of k.beispiele[g] || []) console.log(`      z. B. ${b}`);
  }
}
writeFileSync(process.env.DIAGNOSE_FILE || join(root, 'moodle-diagnose.json'), JSON.stringify({ kurse: alle.map((c) => ({ id: c.id, name: c.fullname, startdate: c.startdate, enddate: c.enddate })), bericht }, null, 2));
