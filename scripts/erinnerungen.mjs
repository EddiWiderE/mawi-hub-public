// Erinnerung 3 Tage vor jeder Abgabe (Hausaufgaben aus Moodle und manuell eingetragene)
// und 10 Tage vor wichtigen Fristen: Klausuren, Rückmeldung, Prüfungsanmeldung.
// Jede Erinnerung kommt genau einmal; ändert sich der Termin, gibt es eine neue.
//   node scripts/erinnerungen.mjs            → fällige Erinnerungen bestimmen, als erledigt merken, nach ERINNERUNG_FILE schreiben
//   node scripts/erinnerungen.mjs --senden   → Datei aus ERINNERUNG_FILE an SITE_URL/api/push-send schicken
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VORLAUF = 3 * 864e5;
const fmt = (d) => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(d);
const wann = (ms) => (ms < 864e5 ? 'morgen' : `in ${Math.ceil(ms / 864e5)} Tagen`);
const VORLAUF_WICHTIG = 10 * 864e5;
const tag = (d) => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);

// „2027-03-15“ + „23:59“ (deutsche Zeit) → Zeitstempel
export function berlin(iso, hm = '23:59') {
  const roh = Date.parse(`${iso}T${hm}:00Z`);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(roh).map((x) => [x.type, x.value]));
  return roh - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - roh);
}

// Liefert die Mitteilungen (eine je Kurs) und den neuen Stand
export function faellige(aufgaben = [], stand = {}, jetzt = Date.now()) {
  const gesendet = { ...(stand.gesendet || {}) };
  const neu = [];
  for (const a of aufgaben) {
    if (!a.abgabe || !a.id) continue;
    const frist = new Date(a.abgabe).getTime();
    const rest = frist - jetzt;
    if (!(rest > 0 && rest <= VORLAUF) || gesendet[a.id] === a.abgabe) continue;
    gesendet[a.id] = a.abgabe;
    neu.push({ ...a, rest, frist });
  }
  // abgelaufene Einträge nach einer Woche vergessen
  for (const [id, frist] of Object.entries(gesendet)) if (new Date(frist).getTime() < jetzt - 7 * 864e5) delete gesendet[id];
  const jeKurs = new Map();
  for (const a of neu.sort((x, y) => x.frist - y.frist)) {
    if (!jeKurs.has(a.kurs)) jeKurs.set(a.kurs, []);
    jeKurs.get(a.kurs).push(a);
  }
  const mitteilungen = [...jeKurs.entries()].map(([kurs, liste]) => ({
    titel: liste.length === 1 ? `⏰ Abgabe ${wann(liste[0].rest)}` : `⏰ ${liste.length} Abgaben in den nächsten Tagen`,
    text: liste.map((a) => `📝 ${kurs}: ${a.titel} – ${fmt(new Date(a.frist))}`).join('\n'),
    url: '/#hausaufgaben',
    kurse: kurs ? [kurs] : undefined,
  }));
  return { mitteilungen, stand: { gesendet } };
}

// Wichtige Termine (10 Tage vorher): Rückmeldung und als wichtig markierte TU-Fristen an alle,
// Klausuren nur an die, die den Kurs belegen
export function wichtige({ fristen = [], klausuren = [] } = {}, stand = {}, jetzt = Date.now()) {
  const gesendet = { ...(stand.gesendet || {}) };
  const kandidaten = [
    ...fristen.filter((f) => f.art === 'rueckmeldung' || f.art === 'pruefungsanmeldung' || f.wichtig).map((f) => ({
      id: `w:${f.id}`, schluessel: f.bis, frist: berlin(f.bis), kurse: f.kurse,
      titel: (rest) => `⚠️ ${f.titel} endet ${wann(rest)}`,
      text: () => [`Frist: ${tag(berlin(f.bis))}${f.betrag ? ` · Betrag ${f.betrag}` : ''}`, f.hinweis].filter(Boolean).join('\n'),
      url: '/#tucan',
    })),
    ...klausuren.filter((k) => k.datum && k.id).map((k) => ({
      id: `w:${k.id}`, schluessel: `${k.datum} ${k.start || ''}`.trim(), frist: berlin(k.datum, k.start || '08:00'), kurse: k.kurs ? [k.kurs] : undefined,
      titel: (rest) => `📝 Klausur ${k.titel} ${wann(rest)}`,
      text: () => [`${tag(berlin(k.datum, k.start || '08:00'))}${k.start ? `, ${k.start}${k.ende ? '–' + k.ende : ''} Uhr` : ''}${k.ort ? ' · ' + k.ort : ''}`, k.status ? 'Termin noch vorläufig – bitte in TUCaN prüfen.' : null].filter(Boolean).join('\n'),
      url: '/#klausuren',
    })),
  ];
  const mitteilungen = [];
  for (const k of kandidaten) {
    const rest = k.frist - jetzt;
    if (!(rest > 0 && rest <= VORLAUF_WICHTIG) || gesendet[k.id] === k.schluessel) continue;
    gesendet[k.id] = k.schluessel;
    mitteilungen.push({ titel: k.titel(rest), text: k.text(), url: k.url, kurse: k.kurse });
  }
  for (const [id, wert] of Object.entries(gesendet)) if (id.startsWith('w:') && Date.parse(wert.slice(0, 10)) < jetzt - 7 * 864e5) delete gesendet[id];
  return { mitteilungen, stand: { ...stand, gesendet } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const datei = process.env.ERINNERUNG_FILE || join(root, 'erinnerungen.json');
  if (process.argv.includes('--senden')) {
    const liste = existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')) : [];
    const { SITE_URL, PUSH_ADMIN_TOKEN } = process.env;
    if (!liste.length) { console.log('Keine Erinnerungen fällig.'); process.exit(0); }
    if (!SITE_URL || !PUSH_ADMIN_TOKEN) { console.log('::warning::Erinnerungen nicht gesendet: SITE_URL oder PUSH_ADMIN_TOKEN fehlt.'); process.exit(0); }
    for (const m of liste) {
      const r = await fetch(`${SITE_URL}/api/push-send`, { method: 'POST', headers: { authorization: `Bearer ${PUSH_ADMIN_TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(m) }).catch((e) => ({ ok: false, status: e.message }));
      console.log(`${m.titel} (${m.kurse?.join(', ') || 'alle'}): ${r.ok ? await r.text() : `::warning::fehlgeschlagen (${r.status})`}`);
    }
    process.exit(0);
  }
  const ha = JSON.parse(readFileSync(join(root, 'public', 'data', 'hausaufgaben.json'), 'utf8'));
  const standPfad = join(root, 'sync', 'erinnerungen.json');
  const alt = existsSync(standPfad) ? JSON.parse(readFileSync(standPfad, 'utf8')) : {};
  const lies = (n) => (existsSync(join(root, 'public', 'data', n)) ? JSON.parse(readFileSync(join(root, 'public', 'data', n), 'utf8')) : {});
  const abgaben = faellige(ha.aufgaben, alt);
  const wichtig = wichtige({ fristen: lies('tucan.json').fristen, klausuren: lies('termine.json').klausuren }, abgaben.stand);
  const mitteilungen = [...wichtig.mitteilungen, ...abgaben.mitteilungen];
  const stand = wichtig.stand;
  mkdirSync(dirname(standPfad), { recursive: true });
  writeFileSync(standPfad, JSON.stringify(stand, null, 2) + '\n');
  writeFileSync(datei, JSON.stringify(mitteilungen));
  console.log(mitteilungen.length ? mitteilungen.map((m) => `${m.titel}\n${m.text}`).join('\n') : 'Keine Erinnerungen fällig.');
}
