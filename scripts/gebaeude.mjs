// Gebäudedaten der TU Darmstadt für den Raumfinder sammeln (läuft im GitHub-Runner):
//  - offizielle Adressen: tu-darmstadt.de/universitaet/campus/gebaeudeadressen
//  - Lage, Umriss, Name, Stockwerke, Eingänge: OpenStreetMap (Overpass, © OpenStreetMap-Mitwirkende, ODbL)
//  - Fotos mit freier Lizenz: Wikimedia Commons
//   node scripts/gebaeude.mjs   → schreibt public/data/gebaeude.json
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const UA = { 'user-agent': 'MawiHub/1.0 (Lerngruppen-Website, Raumfinder; https://github.com/EddiWiderE/Mawi-hub)' };
const holen = async (url, opt = {}) => {
  const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(120000), ...opt, headers: { ...UA, ...(opt.headers || {}) } });
  if (!r.ok) throw new Error(`${url.slice(0, 80)}: HTTP ${r.status}`);
  return r.text();
};
export const REF = /^([A-Z])(\d)\s*\|\s*(\d{2})$/;
export const normRef = (s = '') => { const m = s.trim().match(REF); return m ? `${m[1]}${m[2]}|${m[3]}` : null; };

// Offizielle Adressliste: Zeilen „S1|01“, „Karolinenplatz 5“, „64289 Darmstadt“
export function parseAdressen(html) {
  const zeilen = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<(br|\/p|\/li|\/tr|\/td|\/th|\/div|\/h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ')
    .split('\n').map((z) => z.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const out = {};
  for (let i = 0; i < zeilen.length; i++) {
    const ref = normRef(zeilen[i]);
    if (!ref || out[ref]) continue;
    const teile = [];
    for (let j = i + 1; j < Math.min(i + 4, zeilen.length) && !normRef(zeilen[j]); j++) {
      teile.push(zeilen[j]);
      if (/^\d{5}\s/.test(zeilen[j])) break;
    }
    const plz = teile.findIndex((t) => /^\d{5}\s/.test(t));
    if (plz < 0) continue;
    // Zeile direkt vor der PLZ ist Straße + Hausnummer, alles davor ein Zusatz (z. B. Hallenname)
    out[ref] = { adresse: [...teile.slice(Math.max(0, plz - 1), plz), teile[plz]].join(', '), zusatz: teile.slice(0, Math.max(0, plz - 1)).join(' ') || undefined };
  }
  return out;
}

const runden = (x) => Math.round(x * 1e5) / 1e5;
// Overpass-Antwort → { ref: { name, lat, lon, umriss, stockwerke, eingaenge, raeume } }
export function parseOsm(json) {
  const gebaeude = {};
  const els = json.elements || [];
  for (const e of els) {
    const ref = normRef(e.tags?.ref);
    if (!ref || !e.tags.building || !e.geometry && !e.members) continue;
    const punkte = e.geometry || (e.members || []).filter((m) => m.role === 'outer').flatMap((m) => m.geometry || []);
    if (!punkte.length) continue;
    const umriss = punkte.map((p) => [runden(p.lat), runden(p.lon)]);
    const alt = gebaeude[ref];
    // mehrere Teile mit gleicher Ref (z. B. karo 5): alle Umrisse behalten
    const g = alt || { name: e.tags.name, stockwerke: e.tags['building:levels'] ? Number(e.tags['building:levels']) : undefined, umrisse: [], eingaenge: [], raeume: [] };
    if (!g.name && e.tags.name) g.name = e.tags.name;
    g.umrisse.push(umriss);
    gebaeude[ref] = g;
  }
  for (const [ref, g] of Object.entries(gebaeude)) {
    const alle = g.umrisse.flat();
    g.lat = runden(alle.reduce((s, p) => s + p[0], 0) / alle.length);
    g.lon = runden(alle.reduce((s, p) => s + p[1], 0) / alle.length);
    g.box = [Math.min(...alle.map((p) => p[0])), Math.min(...alle.map((p) => p[1])), Math.max(...alle.map((p) => p[0])), Math.max(...alle.map((p) => p[1]))];
  }
  const inBox = (lat, lon) => Object.entries(gebaeude).find(([, g]) => lat >= g.box[0] - 0.00008 && lat <= g.box[2] + 0.00008 && lon >= g.box[1] - 0.00012 && lon <= g.box[3] + 0.00012);
  for (const e of els) {
    const t = e.tags || {};
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (lat == null) continue;
    if (t.entrance) {
      const treffer = inBox(lat, lon);
      if (treffer) treffer[1].eingaenge.push({ lat: runden(lat), lon: runden(lon), art: t.entrance, name: t.name || t.ref || undefined, rollstuhl: t.wheelchair || undefined });
    } else if (t.indoor === 'room' || t.indoor === 'area') {
      const treffer = inBox(lat, lon);
      if (treffer && (t.ref || t.name)) treffer[1].raeume.push({ ref: t.ref, name: t.name, ebene: t.level, lat: runden(lat), lon: runden(lon) });
    }
  }
  for (const g of Object.values(gebaeude)) { delete g.box; if (!g.raeume.length) delete g.raeume; if (!g.eingaenge.length) delete g.eingaenge; }
  return gebaeude;
}

// Kuratierte Commons-Fotos je Gebäude (nur freie Lizenzen, Urheber wird angezeigt)
export const FOTOS = {
  'L4|02': 'File:TU Darmstadt Hörsaal-Medienzentrum-Campus-Lichtwiese.jpg',
  'L3|01': 'File:TU Darmstadt L301.jpg',
  'L4|01': 'File:TU Darmstadt MensaLichtwiese.jpg',
  'S1|01': 'File:TU Darmstadt, Audimax.jpg',
};

async function fotos() {
  const titel = Object.values(FOTOS).join('|');
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900&titles=${encodeURIComponent(titel)}`;
  const seiten = Object.values(JSON.parse(await holen(url)).query.pages);
  const out = {};
  for (const [ref, t] of Object.entries(FOTOS)) {
    const s = seiten.find((p) => p.title === t.replace(/_/g, ' '));
    const ii = s?.imageinfo?.[0];
    if (!ii) { console.log(`::warning::Foto fehlt: ${t}`); continue; }
    const m = ii.extmetadata || {};
    const lizenz = m.LicenseShortName?.value || '';
    if (!/CC|Public domain|GFDL|CC0/i.test(lizenz)) { console.log(`Foto übersprungen (Lizenz ${lizenz}): ${t}`); continue; }
    out[ref] = { url: ii.thumburl || ii.url, seite: ii.descriptionurl, urheber: (m.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 80), lizenz };
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const adressen = parseAdressen(await holen('https://www.tu-darmstadt.de/universitaet/campus/gebaeudeadressen_2/index.de.jsp'));
  console.log(`Adressen: ${Object.keys(adressen).length}`);
  // Darmstadt (Stadtmitte, Lichtwiese, Botanischer Garten, Hochschulstadion)
  const bbox = '49.850,8.640,49.885,8.700';
  const q = `[out:json][timeout:120];
    (way["building"]["ref"~"^[SLBH][0-9] ?\\\\| ?[0-9]{2}$"](${bbox});relation["building"]["ref"~"^[SLBH][0-9] ?\\\\| ?[0-9]{2}$"](${bbox}););
    out tags geom;
    (way["building"]["ref"~"^[SLBH][0-9] ?\\\\| ?[0-9]{2}$"](${bbox}););
    (node(w)["entrance"];);
    out;
    (nwr["indoor"~"^(room|area)$"](${bbox}););
    out tags center;`;
  let osm = {};
  for (const ep of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']) {
    try {
      osm = parseOsm(JSON.parse(await holen(ep, { method: 'POST', body: new URLSearchParams({ data: q }), headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' } })));
      if (Object.keys(osm).length) { console.log(`OSM (${ep}): ${Object.keys(osm).length} Gebäude`); break; }
    } catch (e) { console.log(`OSM ${ep}: ${e.message}`); }
  }
  // OSM nicht erreichbar: Umrisse/Eingänge aus dem letzten Stand weiterverwenden
  const pfadAlt = join(root, 'public', 'data', 'gebaeude.json');
  const alt = existsSync(pfadAlt) ? JSON.parse(readFileSync(pfadAlt, 'utf8')).gebaeude || {} : {};
  if (!Object.keys(osm).length) {
    for (const [ref, g] of Object.entries(alt)) if (g.lat && !g.ungefaehr) osm[ref] = { name: g.name, stockwerke: g.stockwerke, umrisse: g.umrisse, eingaenge: g.eingaenge, raeume: g.raeume, lat: g.lat, lon: g.lon };
    console.log(`::warning::OpenStreetMap nicht erreichbar – ${Object.keys(osm).length} Gebäude aus dem letzten Stand übernommen`);
    if (!Object.keys(osm).length) { console.log('::error::Keine Lagedaten – gebaeude.json bleibt unverändert'); process.exit(1); }
  }
  // Gebäude ohne OSM-Umriss: Lage über die Adresse (Nominatim, max. 1 Anfrage/s)
  for (const [ref, a] of Object.entries(adressen)) {
    if (osm[ref] || !/\d{5}/.test(a.adresse) || !/[a-zäöüß]{3,}.*\d/i.test(a.adresse.split(',')[0])) continue;
    try {
      const treffer = JSON.parse(await holen(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q=${encodeURIComponent(a.adresse)}`));
      if (treffer[0]) osm[ref] = { lat: runden(Number(treffer[0].lat)), lon: runden(Number(treffer[0].lon)), ungefaehr: true };
    } catch (e) { console.log(`Nominatim ${ref}: ${e.message}`); }
    await new Promise((r) => setTimeout(r, 1100));
  }
  console.log(`Über Adresse verortet: ${Object.values(osm).filter((g) => g.ungefaehr).length}`);
  const bilder = await fotos().catch((e) => (console.log(`::warning::Commons: ${e.message}`), {}));
  const gebaeude = {};
  for (const ref of [...new Set([...Object.keys(adressen), ...Object.keys(osm)])].sort()) {
    if (!osm[ref] && !adressen[ref]) continue;
    gebaeude[ref] = { ...(adressen[ref] || {}), ...(osm[ref] || {}), foto: bilder[ref] };
  }
  const mitRaeumen = Object.entries(gebaeude).filter(([, g]) => g.raeume);
  console.log(`Gebäude gesamt: ${Object.keys(gebaeude).length}, mit Lage: ${Object.values(gebaeude).filter((g) => g.lat).length}, mit Eingängen: ${Object.values(gebaeude).filter((g) => g.eingaenge).length}, mit Räumen in OSM: ${mitRaeumen.length}`);
  for (const [ref, g] of mitRaeumen) console.log(`  Räume in ${ref}: ${g.raeume.slice(0, 15).map((r) => `${r.ref || r.name}${r.ebene ? '@' + r.ebene : ''}`).join(', ')}`);
  for (const ref of ['L2|01', 'L2|02', 'L2|07', 'L3|01', 'L4|02', 'S1|01', 'S2|08']) console.log(`  ${ref}: ${JSON.stringify({ ...gebaeude[ref], umrisse: gebaeude[ref]?.umrisse?.length }).slice(0, 300)}`);
  writeFileSync(join(root, 'public', 'data', 'gebaeude.json'), JSON.stringify({
    _quelle: 'Adressen: TU Darmstadt (Gebäudeadressen). Lage, Umrisse, Eingänge: © OpenStreetMap-Mitwirkende (ODbL). Fotos: Wikimedia Commons (Lizenz je Foto).',
    aktualisiert: new Date().toISOString(),
    gebaeude,
  }) + '\n');
}
