// Scannt public/files/cloud/<Kurs>/<Ordner>/... (Moodle, aktuell) und public/files/mawicloud/<Kurs>/...
// (eigene MaWi Cloud) und schreibt public/data/cloud.json.
// Läuft automatisch beim Vercel-Build; lokal: npm run index
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ausblender } from '../lib/ausblenden.js';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const cloud = join(root, 'files', 'cloud');
const mawicloud = join(root, 'files', 'mawicloud');
const configPfad = fileURLToPath(new URL('../sync.config.json', import.meta.url));
const ausgeblendet = ausblender(existsSync(configPfad) ? JSON.parse(readFileSync(configPfad, 'utf8')).ausblenden : []);

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && e.name !== 'README.md')
    .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}

export function buildIndex(dir = cloud) {
  const kurse = new Map();
  if (!existsSync(dir)) return { generiert: new Date().toISOString(), kurse: [] };
  for (const file of walk(dir)) {
    if (ausgeblendet(relative(join(root, 'files'), file))) continue;
    const teile = relative(dir, file).split(sep);
    const kurs = teile.length > 1 ? teile[0] : 'Allgemein';
    const ordner = teile.length > 2 ? teile.slice(1, -1).join(' / ') : '';
    const name = teile.at(-1);
    if (!kurse.has(kurs)) kurse.set(kurs, new Map());
    const ordnerMap = kurse.get(kurs);
    if (!ordnerMap.has(ordner)) ordnerMap.set(ordner, []);
    // .link-Dateien (vom Moodle-Sync): Videos/Links, die nicht hochgeladen werden
    if (name.endsWith('.link')) {
      try {
        const l = JSON.parse(readFileSync(file, 'utf8'));
        if (!/^https?:\/\//.test(l.url)) continue;
        ordnerMap.get(ordner).push({ name: l.titel || name.slice(0, -5), pfad: l.url, groesse: 0, typ: l.typ || 'link', link: true, ...(l.youtube ? { youtube: l.youtube } : {}) });
      } catch {}
      continue;
    }
    ordnerMap.get(ordner).push({
      name,
      pfad: '/' + relative(root, file).split(sep).map(encodeURIComponent).join('/'),
      groesse: statSync(file).size,
      typ: extname(name).slice(1).toLowerCase(),
      ueberarbeitet: /[_-]ueberarbeitet\.[a-z]+$/i.test(name),
    });
  }
  const sortiert = (a, b) => a.localeCompare(b, 'de', { numeric: true });
  return {
    generiert: new Date().toISOString(),
    kurse: [...kurse.keys()].sort(sortiert).map((kurs) => ({
      name: kurs,
      ordner: [...kurse.get(kurs).entries()]
        .sort(([a], [b]) => sortiert(a, b))
        .map(([name, dateien]) => ({ name, dateien: dateien.sort((a, b) => sortiert(a.name, b.name)) })),
    })),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const aktuell = buildIndex(cloud);
  const archiv = buildIndex(mawicloud);
  const index = { generiert: aktuell.generiert, kurse: aktuell.kurse, archiv: archiv.kurse };
  writeFileSync(join(root, 'data', 'cloud.json'), JSON.stringify(index, null, 2) + '\n');
  const anzahl = (liste) => liste.reduce((n, k) => n + k.ordner.reduce((m, o) => m + o.dateien.length, 0), 0);
  console.log(`cloud.json: ${aktuell.kurse.length} Kurse / ${anzahl(aktuell.kurse)} Dateien aktuell, ${archiv.kurse.length} Kurse / ${anzahl(archiv.kurse)} Dateien MaWi Cloud`);
}
