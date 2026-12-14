// Erzeugt iCalendar-Dateien (.ics) – im Browser (Download) und in api/calendar.js (Abo) genutzt.

const TZ = 'Europe/Berlin';
const WOCHENTAGE = { So: 0, Mo: 1, Di: 2, Mi: 3, Do: 4, Fr: 5, Sa: 6 };
const RRULE_TAGE = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

const VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  `TZID:${TZ}`,
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
];

const esc = (s = '') => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

function fold(line) {
  const out = [];
  while (line.length > 73) {
    out.push(line.slice(0, 73));
    line = ' ' + line.slice(73);
  }
  out.push(line);
  return out.join('\r\n');
}

const ymd = (iso) => iso.replace(/-/g, '');
const hms = (t) => t.replace(':', '') + '00';
const local = (date, time) => `TZID=${TZ}:${ymd(date)}T${hms(time)}`;

function addDays(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const weekday = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay();

function firstOnOrAfter(iso, day) {
  return addDays(iso, (day - weekday(iso) + 7) % 7);
}

function stamp(now) {
  return new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
}

function vevent({ uid, start, end, titel, ort, beschreibung, extra = [] }, now) {
  return [
    'BEGIN:VEVENT',
    `UID:${uid}@mawi-hub`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART;${start}`,
    `DTEND;${end}`,
    `SUMMARY:${esc(titel)}`,
    ort ? `LOCATION:${esc(ort)}` : null,
    beschreibung ? `DESCRIPTION:${esc(beschreibung)}` : null,
    ...extra,
    'END:VEVENT',
  ].filter(Boolean);
}

// Findet die Veranstaltung an diesem Tag statt? (Wochentag, Zeitraum, Rhythmus, Pausen, Ausfälle)
export function findetStatt(v, semester, iso) {
  const von = v.von || semester.start;
  const bis = v.bis || semester.ende;
  if (iso < von || iso > bis || weekday(iso) !== WOCHENTAGE[v.tag]) return false;
  if ((semester.pausen || []).some((p) => iso >= p.von && iso <= p.bis)) return false;
  if ((v.ausfall || []).includes(iso)) return false;
  if (v.rhythmus === '14-täglich') {
    const erster = firstOnOrAfter(von, WOCHENTAGE[v.tag]);
    const wochen = Math.round((Date.parse(iso) - Date.parse(erster)) / (7 * 864e5));
    if (wochen % 2) return false;
  }
  return true;
}

export const raumAm = (v, iso) => (v.raumwechsel && v.raumwechsel[iso]) || v.ort;

// notizAm: besondere Termine einer Reihe (z. B. „Lernstandscheck 1“) ersetzen an dem Tag die Art
export function termineAm(termine, iso) {
  return termine.vorlesungen.filter((v) => findetStatt(v, termine.semester, iso)).map((v) => (v.notizAm?.[iso] ? { ...v, typ: v.notizAm[iso] } : v));
}

export { addDays };

// Wöchentliche Vorlesung über das ganze Semester, ohne vorlesungsfreie Zeiten.
export function vorlesungEvent(v, semester, now = Date.now()) {
  const tag = WOCHENTAGE[v.tag];
  const von = v.von || semester.start;
  const bis = v.bis || semester.ende;
  const erster = firstOnOrAfter(von, tag);
  const intervall = v.rhythmus === '14-täglich' ? ';INTERVAL=2' : '';
  const exdates = [];
  for (const p of semester.pausen || []) {
    for (let d = firstOnOrAfter(p.von, tag); d <= p.bis; d = addDays(d, 7)) exdates.push(`EXDATE;${local(d, v.start)}`);
  }
  for (const d of v.ausfall || []) exdates.push(`EXDATE;${local(d, v.start)}`);
  const raeume = Object.entries(v.raumwechsel || {}).map(([d, r]) => `Am ${d.split('-').reverse().join('.')} in ${r}`);
  const notizen = Object.entries(v.notizAm || {}).map(([d, n]) => `${d.split('-').reverse().join('.')}: ${n}`);
  return vevent(
    {
      uid: v.id,
      start: local(erster, v.start),
      end: local(erster, v.ende),
      titel: v.typ && v.typ !== 'Vorlesung' ? `${v.titel} (${v.typ})` : v.titel,
      ort: v.ort,
      beschreibung: [v.dozent, v.hinweis, ...raeume, ...notizen].filter(Boolean).join('\n'),
      extra: [`RRULE:FREQ=WEEKLY${intervall};BYDAY=${RRULE_TAGE[tag]};UNTIL=${ymd(bis)}T225959Z`, ...exdates],
    },
    now,
  );
}

// Einzeltermin (Klausur, Event, Frist) mit datum/start/ende.
export function einzelEvent(t, kategorie, now = Date.now()) {
  const start = t.start || '00:00';
  const ende = t.ende || addHour(start);
  // ganztägig (z. B. gemeldeter Termin ohne Uhrzeit): VALUE=DATE, Ende = Folgetag
  const datum = (iso) => `VALUE=DATE:${iso.replace(/-/g, '')}`;
  return vevent(
    {
      uid: t.id,
      start: t.ganztags ? datum(t.datum) : local(t.datum, start),
      end: t.ganztags ? datum(addDays(t.datum, 1)) : local(t.datum, ende),
      titel: (kategorie ? `${kategorie}: ${t.titel}` : t.titel) + (t.termin && t.termin !== 'Option' ? ` (${t.termin})` : ''),
      ort: t.ort,
      beschreibung: [t.beschreibung, t.link, t.gemeldet ? t.veranstalter : null].filter(Boolean).join('\n'),
    },
    now,
  );
}

function addHour(t) {
  const [h, m] = t.split(':').map(Number);
  return `${String(Math.min(h + 1, 23)).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function wrap(name, events) {
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Mawi Hub//DE',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${esc(name)}`,
      `X-WR-TIMEZONE:${TZ}`,
      ...VTIMEZONE,
      ...events.flat(),
      'END:VCALENDAR',
    ]
      .map(fold)
      .join('\r\n') + '\r\n'
  );
}

// Nur bestätigte Klausuren in den Kalender (nicht: offen, unklar, vorläufig)
export const sicher = (k) => Boolean(k.datum) && !k.status;

// TU-Fristen (tucan.json) als ganztägige Termine am letzten Tag; Nachfristen nicht
export const fristEvents = (fristen = []) => fristen.filter((f) => f.bis && f.art !== 'nachfrist').map((f) => ({
  id: f.id, datum: f.bis, ganztags: true, kategorie: f.art === 'semester' ? 'TU' : 'Frist',
  titel: f.von !== f.bis ? `${f.titel} – letzter Tag` : f.titel,
  beschreibung: [f.von !== f.bis ? `Zeitraum ${f.von.split('-').reverse().join('.')} – ${f.bis.split('-').reverse().join('.')}` : null, f.betrag ? `Betrag ${f.betrag}` : null, f.hinweis, f.quelle].filter(Boolean).join('\n'),
}));

// nur: 'vorlesungen' | 'klausuren' | 'events' | undefined (alles)
export function buildCalendar({ termine, events = [], fristen = [] }, { nur, now = Date.now() } = {}) {
  const teile = [];
  if (!nur) teile.push(...fristEvents(fristen).map((f) => einzelEvent(f, f.kategorie, now)));
  if (!nur || nur === 'vorlesungen') teile.push(...termine.vorlesungen.map((v) => vorlesungEvent(v, termine.semester, now)));
  if (!nur || nur === 'klausuren') teile.push(...termine.klausuren.filter(sicher).map((k) => einzelEvent(k, 'Klausur', now)));
  if (!nur || nur === 'events') teile.push(...events.map((e) => einzelEvent(e, 'Mawi-Event', now)));
  return wrap(`Mawi ${termine.semester.name}`, teile);
}

export function singleCalendar(eventLines, name = 'Mawi Termin') {
  return wrap(name, [eventLines]);
}

// Grundpraktikum II: allgemeinen Praktikumstermin durch die Versuche der eigenen Gruppe ersetzen.
// Ist für den Wochentag der Gruppe noch kein Plan da, bleibt nur der allgemeine Termin dieses Tages.
export function gp2Anpassen(termine, plan, gruppe) {
  if (!plan || !gruppe) return termine;
  const tag = Object.entries(plan.tage || {}).find(([, gs]) => gs.includes(String(gruppe)))?.[0];
  if (!tag) return termine;
  const stand = plan.stand.split('-').reverse().join('.');
  const eigene = plan.termine.filter((t) => t.gruppen.includes(String(gruppe)));
  const istPraktikum = (v) => v.kurs === 'Gp' && v.typ === 'Praktikum';
  let vorlesungen = termine.vorlesungen.filter((v) => !istPraktikum(v) || v.tag === tag);
  if (eigene.length) {
    vorlesungen = vorlesungen.filter((v) => !istPraktikum(v));
    for (const t of eigene) {
      const v = plan.versuche[t.versuch];
      // Wochentag aus dem Datum (eine Mittwochsgruppe kann auch dienstags einen Versuch haben)
      const wt = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(t.datum + 'T12:00:00Z').getUTCDay()];
      vorlesungen.push({
        id: `gp2-${gruppe}-${t.datum}-${t.versuch}`, kurs: 'Gp', typ: 'Versuch', titel: `GP II: ${v.name}`, tag: wt,
        start: t.start || v.start, ende: t.ende || v.ende, ort: v.ort, von: t.datum, bis: t.datum, gp2Quiz: v.quiz,
        hinweis: [`Gruppe ${gruppe} · nach Zeitplan vom ${stand} an diesem Tag – bitte kurz vorher prüfen, falls sich etwas ändert`, v.hinweis].filter(Boolean).join('\n'),
      });
    }
  }
  return { ...termine, vorlesungen };
}
