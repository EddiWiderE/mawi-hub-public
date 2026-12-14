// Raumangaben der TU Darmstadt lesen: „L201/128“, „L2|01, 161“, „L2|07 (M³), 216“, „S2|08 171“,
// „S101/A1“, „Computer Pool (L2|01, 227)“, „L402/1 + L402/2“ → { gebaeude: 'L2|01', raum: '128' }
const MUSTER = /\b([SLBHW])\s?(\d)\s?\|?\s?(\d{2})\b(?:\s*\([^)]*\))?\s*(?:[\/,]\s*|\s+)([A-Z]{0,2}\d{1,4}[A-Za-z]?|[A-Z]\d{0,4})\b/g;
const NUR_GEBAEUDE = /\b([SLBHW])\s?(\d)\s?\|\s?(\d{2})\b/;

export function raeumeIn(text = '') {
  const out = [];
  for (const m of String(text).matchAll(MUSTER)) {
    const r = { gebaeude: `${m[1]}${m[2]}|${m[3]}`, raum: m[4] };
    if (!out.some((x) => x.gebaeude === r.gebaeude && x.raum === r.raum)) out.push(r);
  }
  if (!out.length) {
    const g = String(text).match(NUR_GEBAEUDE);
    if (g) out.push({ gebaeude: `${g[1]}${g[2]}|${g[3]}`, raum: null });
  }
  return out;
}

export const raumSchluessel = (r) => (r.raum ? `${r.gebaeude} ${r.raum}` : r.gebaeude);
export function ausSchluessel(s = '') {
  const [r] = raeumeIn(decodeURIComponent(s).replace(/^#/, ''));
  return r || null;
}

// Stockwerk aus der Raumnummer schätzen: dreistellig → erste Ziffer (128 → 1. OG), sonst unbekannt
export function geschoss(raum) {
  if (!raum || !/^\d{3}[a-z]?$/.test(raum)) return null;
  const z = Number(raum[0]);
  return z === 0 ? 'Erdgeschoss' : `${z}. Obergeschoss`;
}

// Bekannte Bezeichnungen, damit die Liste lesbar bleibt
export const BEKANNT = {
  'L4|02': 'Hörsaal- und Medienzentrum Lichtwiese',
  'S1|01': 'karo 5 / Audimax',
  'L2|01': 'Chemie (Lichtwiese)',
  'L2|07': 'M³ (Materialwissenschaft)',
};

// Routenplaner-Links (zu Fuß, ÖPNV) zu einem Punkt
// ohne Koordinaten: Route zur Adresse
export function routenLinks(lat, lon, name = '', adresse = '') {
  const ziel = lat != null ? `${lat},${lon}` : encodeURIComponent(adresse);
  return {
    google: `https://www.google.com/maps/dir/?api=1&destination=${ziel}&travelmode=walking`,
    googleOepnv: `https://www.google.com/maps/dir/?api=1&destination=${ziel}&travelmode=transit`,
    apple: `https://maps.apple.com/?daddr=${ziel}&dirflg=w${name ? '&q=' + encodeURIComponent(name) : ''}`,
    osm: lat != null ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=%3B${lat}%2C${lon}#map=18/${lat}/${lon}` : `https://www.openstreetmap.org/search?query=${encodeURIComponent(adresse)}`,
  };
}

// Ziel für die Route: Haupteingang, sonst irgendein Eingang, sonst Gebäudemitte
export function zielpunkt(g) {
  const e = g?.eingaenge || [];
  const p = e.find((x) => x.art === 'main') || e.find((x) => x.art === 'yes') || e[0];
  return p ? { lat: p.lat, lon: p.lon, eingang: true } : g?.lat ? { lat: g.lat, lon: g.lon, eingang: false, ungefaehr: !!g.ungefaehr } : null;
}
