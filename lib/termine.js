// „Termin melden“: Prüfung der Eingaben und wer was löschen darf.
const ARTEN = ['Event', 'Treffen', 'Frist', 'Klausur', 'Sonstiges'];
const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');
const ZEIT = /^([01]\d|2[0-3]):[0-5]\d$/;

export function pruefeTermin(e = {}, nutzer, jetzt = Date.now()) {
  const titel = text(e.titel, 80);
  if (titel.length < 3) return { fehler: 'Bitte einen Titel angeben (mind. 3 Zeichen).' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.datum || '') || Number.isNaN(Date.parse(e.datum))) return { fehler: 'Bitte ein gültiges Datum angeben.' };
  const tag = Date.parse(e.datum + 'T12:00:00Z');
  if (tag < jetzt - 2 * 864e5) return { fehler: 'Das Datum liegt in der Vergangenheit.' };
  if (tag > jetzt + 400 * 864e5) return { fehler: 'Das Datum liegt zu weit in der Zukunft.' };
  const start = ZEIT.test(e.start || '') ? e.start : '';
  const ende = start && ZEIT.test(e.ende || '') && e.ende > start ? e.ende : '';
  return {
    termin: {
      id: `ev-n-${jetzt.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      titel, datum: e.datum, start, ende,
      ort: text(e.ort, 80), beschreibung: text(e.beschreibung, 500),
      art: ARTEN.includes(e.art) ? e.art : 'Event',
      von: text(nutzer, 40) || 'unbekannt', erstellt: jetzt,
    },
  };
}

export const darfLoeschen = (termin, nutzer) => !!nutzer && (termin.von === nutzer || String(nutzer).toLowerCase() === 'eddi');

// Für Anzeige und Kalender: im Format von events.json, vergangene (> 1 Tag) weglassen
export function alsEvents(termine = [], jetzt = Date.now()) {
  return termine
    .filter((t) => Date.parse(t.datum + 'T23:59:59Z') > jetzt - 864e5)
    .map((t) => ({ ...t, start: t.start || '00:00', ganztags: !t.start, veranstalter: `gemeldet von ${t.von}`, gemeldet: true }));
}
