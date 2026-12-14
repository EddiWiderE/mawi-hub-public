// Öffentliche Fristen der TU Darmstadt (ohne Login): Rückmeldung, Vorlesungszeit, Semestertermine.
// Prüfungstermine stehen nur in TUCaN (Login) – die Klausuren kommen weiter aus termine.json.
//   node scripts/tu-fristen.mjs            → Seiten lesen, public/data/tucan.json aktualisieren
//   node scripts/tu-fristen.mjs --trocken  → nur anzeigen, was gefunden wurde (ändert nichts)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const QUELLEN = {
  semester: 'https://www.tu-darmstadt.de/studieren/studierende_tu/semestermine/index.de.jsp',
  beitrag: 'https://www.tu-darmstadt.de/semesterbeitrag',
};
const kopf = { 'user-agent': 'Mozilla/5.0 (compatible; MawiHub/1.0; Lerngruppe MaWi TU Darmstadt)', 'accept-language': 'de' };
const ENT = { nbsp: ' ', amp: '&', ndash: '–', mdash: '—', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', euro: '€', quot: '"', lt: '<', gt: '>' };
const entschluesseln = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n] ?? ' ');
const zelle = (html) => entschluesseln(html.replace(/<br[^>]*>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

// Alle Tabellen als Liste von Zeilen (Zellen als Text)
export const tabellen = (html) => (html.match(/<table[\s\S]*?<\/table>/gi) || []).map((t) =>
  (t.match(/<tr[\s\S]*?<\/tr>/gi) || []).map((tr) => (tr.match(/<t[dh][\s\S]*?<\/t[dh]>/gi) || []).map(zelle)).filter((z) => z.some(Boolean)));

const ISO = (d, m, j) => `${j}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const EIN = /(\d{1,2})\.(\d{1,2})\.(\d{4})/;
// „01.07.2026 – 15.09.2026“ → { von, bis }; einzelnes Datum → { von: bis: gleich }; sonst null
export function zeitraum(s) {
  const r = s.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})?\s*[–—-]\s*(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (r) return { von: ISO(r[1], r[2], r[3] || r[6]), bis: ISO(r[4], r[5], r[6]) };
  if (/[–—-]/.test(s) || !EIN.test(s)) return null; // „Anfang Juni – 15.07.“ ist zu ungenau
  const e = s.match(EIN);
  return { von: ISO(e[1], e[2], e[3]), bis: ISO(e[1], e[2], e[3]) };
}

// Semesterbezeichnung aus dem Semesterbeginn (01.04. → SoSe, 01.10. → WiSe)
const semesterAus = (iso) => {
  const [j, m, d] = iso.split('-').map(Number);
  if (d !== 1) return null;
  if (m === 4) return `SoSe ${j}`;
  if (m === 10) return `WiSe ${j}/${String(j + 1).slice(2)}`;
  return null;
};

// Semestertermine-Seite → Semester und Fristen
export function parseSemester(html, quelle = QUELLEN.semester) {
  const semester = [];
  const fristen = [];
  let akt = null;
  for (const t of tabellen(html)) {
    for (const [label = '', wert = ''] of t) {
      const z = zeitraum(wert);
      if (!z) continue;
      if (/^Beginn des Semesters/i.test(label) && semesterAus(z.von)) {
        akt = { name: semesterAus(z.von), beginn: z.von };
        semester.push(akt);
      } else if (akt && /^Beginn der Lehrveranstaltungen/i.test(label)) akt.vlBeginn = z.von;
      else if (akt && /^Ende der Lehrveranstaltungen/i.test(label)) akt.vlEnde = z.von;
      else if (akt && /^(Ende|Beginn) des Semesters/i.test(label)) akt.ende = z.von; // Tippfehler auf der Seite abfangen
      else if (akt && /Weihnachtspause/i.test(label)) akt.pause = z;
      else if (/Freischaltung des Vorlesungsverzeichnisses/i.test(label))
        fristen.push({ id: `tu-vv-${z.von}`, art: 'semester', titel: 'Vorlesungsverzeichnis in TUCaN freigeschaltet', ...z, hinweis: 'Ab diesem Tag ist die Anmeldung zu Modulen und Lehrveranstaltungen offen.', quelle });
      else if (/^Nachfrist R(ü|ue)ckmelde/i.test(label))
        fristen.push({ id: `tu-rm-nach-${z.bis}`, art: 'nachfrist', titel: label.replace(/\*+$/, '').replace(/Rückmeldefrist/, 'Rückmeldung').trim(), ...z, hinweis: 'Nur mit 30 € Säumnisgebühr – danach ist keine Rückmeldung mehr möglich.', quelle });
      else if (/^R(ü|ue)ckmeldefrist/i.test(label))
        fristen.push({ id: `tu-rm-${z.bis}`, art: 'rueckmeldung', titel: label.replace(/^Rückmeldefrist/i, 'Rückmeldung').trim(), ...z, hinweis: 'Semesterbeitrag überweisen (Verwendungszweck: Matrikelnummer). Bank und TU brauchen 5–10 Tage.', quelle });
    }
  }
  // Vorlesungsbeginn und -ende als Fristen „Semester“
  for (const s of semester) {
    if (s.vlBeginn) fristen.push({ id: `tu-vl-start-${s.vlBeginn}`, art: 'semester', titel: `Vorlesungsbeginn ${s.name}`, von: s.vlBeginn, bis: s.vlBeginn, quelle });
    if (s.vlEnde) fristen.push({ id: `tu-vl-ende-${s.vlEnde}`, art: 'semester', titel: `Letzter Vorlesungstag ${s.name}`, von: s.vlEnde, bis: s.vlEnde, quelle });
  }
  return { semester, fristen };
}

// Semesterbeitrag-Seite → Beträge je Zahlungszeitraum (regulär / mit Nachfrist)
export function parseBeitrag(html) {
  const out = [];
  for (const t of tabellen(html))
    for (const [label = '', betrag = ''] of t) {
      const z = /Zahlungseingang/i.test(label) && zeitraum(label);
      if (z && /\d,\d{2}\s*€/.test(betrag)) out.push({ ...z, betrag: betrag.match(/[\d.]+,\d{2}\s*€/)[0] });
    }
  return out;
}

// Alles zusammenführen: nur aktuelle Fristen (bis ≥ heute, höchstens 13 Monate voraus)
export function zusammenfuehren({ semester, fristen }, beitraege = [], alt = {}, heute = new Date().toISOString().slice(0, 10)) {
  const grenze = new Date(Date.parse(heute) + 400 * 864e5).toISOString().slice(0, 10);
  for (const f of fristen) {
    const b = beitraege.find((x) => x.bis === f.bis);
    if (b && /rueckmeldung|nachfrist/.test(f.art)) f.betrag = b.betrag;
  }
  // von Hand eingetragene Fristen (z. B. Prüfungsanmeldung des Fachbereichs) bleiben erhalten
  const manuell = (alt.fristen || []).filter((f) => f.manuell);
  const alle = [...fristen, ...manuell]
    .filter((f) => f.bis >= heute && f.von <= grenze)
    .filter((f, i, a) => a.findIndex((x) => x.id === f.id) === i)
    .sort((a, b) => a.bis.localeCompare(b.bis));
  return {
    _hinweis: 'Automatisch von den öffentlichen Seiten der TU Darmstadt (ohne Login). Prüfungstermine stehen nur in TUCaN.',
    aktualisiert: new Date().toISOString(),
    quelle: Object.values(QUELLEN),
    semester: semester.filter((s) => (s.ende || s.beginn) >= heute).slice(0, 2),
    fristen: alle,
    hinweise: alt.hinweise || [],
  };
}

async function holen(url) {
  const r = await fetch(url, { headers: kopf, redirect: 'follow', signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const pfad = join(root, 'public', 'data', 'tucan.json');
  const alt = existsSync(pfad) ? JSON.parse(readFileSync(pfad, 'utf8')) : {};
  const sem = parseSemester(await holen(QUELLEN.semester));
  const beitraege = await holen(QUELLEN.beitrag).then(parseBeitrag).catch((e) => (console.log(`::warning::Semesterbeitrag nicht lesbar: ${e.message}`), []));
  const neu = zusammenfuehren(sem, beitraege, alt);
  for (const f of neu.fristen) console.log(`${f.art.padEnd(12)} ${f.von}${f.von !== f.bis ? ' – ' + f.bis : '             '}  ${f.titel}${f.betrag ? ` (${f.betrag})` : ''}`);
  for (const s of neu.semester) console.log(`Semester ${s.name}: VL ${s.vlBeginn} – ${s.vlEnde}${s.pause ? `, Pause ${s.pause.von} – ${s.pause.bis}` : ''}`);
  // Seite umgebaut? Dann lieber den alten Stand behalten als alles zu löschen
  if (!sem.fristen.some((f) => f.art === 'rueckmeldung') || !sem.semester.length) {
    console.log('::warning::TU-Seite hat sich verändert – keine Rückmeldefrist gefunden, tucan.json bleibt unverändert.');
    process.exit(0);
  }
  if (!process.argv.includes('--trocken')) writeFileSync(pfad, JSON.stringify(neu, null, 2) + '\n');
}
