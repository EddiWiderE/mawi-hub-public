import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSemester, parseBeitrag, zusammenfuehren, zeitraum } from '../scripts/tu-fristen.mjs';
import { wichtige, berlin } from '../scripts/erinnerungen.mjs';

const tab = (zeilen) => `<table><tbody>${zeilen.map((z) => `<tr>${z.map((c) => `<td><p>${c}</p></td>`).join('')}</tr>`).join('')}</tbody></table>`;
// Aufbau wie auf tu-darmstadt.de/…/semestermine (Stand 11/2026)
const SEITE = `<h2>Wintersemester 2026/27</h2>` + tab([
  ['Beginn des Semesters', '01.10.2026'], ['Beginn der Lehrveranstaltungen', '12.10.2026'], ['Ende der Lehrveranstaltungen', '12.02.2027'],
  ['Ende des Semesters', '31.03.2027'], ['Weihnachtspause', '21.12.2026 &#8211; 08.01.2027'], ['Freischaltung des Vorlesungsverzeichnisses', '01.09.2026'],
]) + tab([
  ['<a href="/rueckmeldung">Weitere Informationen zur Rückmeldung finden Sie hier.</a>'],
  ['Rückmeldefrist für WiSe 2026/27', '01.07.2026 – 15.09.2026'], ['Nachfrist Rückmeldefrist für WiSe 2026/27*', '16.09.2026 – 30.09.2026'],
  ['Studiengangwechsel zum SoSe 2027', 'Anfang Dezember 2026 – 15.01./15.03.2027'], ['Prüfungstermine', 'Prüfungstermine finden Sie in TUCaN'],
]) + `<h2>Sommersemester 2027</h2>` + tab([
  ['Beginn des Semesters', '01.04.2027'], ['Beginn der Lehrveranstaltungen', '12.04.2027'], ['Ende der Lehrveranstaltungen', '16.07.2027'],
  ['Ende des Semesters', '30.09.2027'], ['Freischaltung des Vorlesungsverzeichnisses', '01.03.2027'],
]) + tab([
  ['Rückmeldefrist für SoSe 2027', '15.01.2027 &#8211; 15.03.2027'], ['Nachfrist Rückmeldefrist für SoSe 2027*', '16.03.2027 – 31.03.2027'],
]) + tab([
  ['Beginn des Semesters', '01.04.2029'], ['Ende der Lehrveranstaltungen', '20.07.2029'], ['Beginn des Semesters', '30.09.2029'], // Tippfehler der Seite
]);
const BEITRAG = tab([
  ['Frist Zahlungseingang', 'Studierende*', 'Internationale'],
  ['Zahlungseingang 15.01.2027 &#8211; 15.03.2027', '402,68 €', '352,68 €'],
  ['Zahlungseingang 16.03.2027 &#8211; 31.03.2027', '432,68 €', '382,68 €'],
]);

test('Zeiträume lesen', () => {
  assert.deepEqual(zeitraum('01.07.2026 – 15.09.2026'), { von: '2026-07-01', bis: '2026-09-15' });
  assert.deepEqual(zeitraum('01.09.2026'), { von: '2026-09-01', bis: '2026-09-01' });
  assert.equal(zeitraum('Anfang Dezember 2026 – 15.01./15.03.2027'), null);
  assert.equal(zeitraum('Prüfungstermine finden Sie in TUCaN'), null);
});

test('Semestertermine-Seite: Semester und Fristen', () => {
  const { semester, fristen } = parseSemester(SEITE);
  assert.deepEqual(semester.map((s) => s.name), ['WiSe 2026/27', 'SoSe 2027', 'SoSe 2029']);
  assert.deepEqual(semester[0], { name: 'WiSe 2026/27', beginn: '2026-10-01', vlBeginn: '2026-10-12', vlEnde: '2027-02-12', ende: '2027-03-31', pause: { von: '2026-12-21', bis: '2027-01-08' } });
  assert.equal(semester[2].ende, '2029-09-30');
  const rm = fristen.find((f) => f.id === 'tu-rm-2027-03-15');
  assert.equal(rm.art, 'rueckmeldung');
  assert.equal(rm.titel, 'Rückmeldung für SoSe 2027');
  assert.equal(rm.von, '2027-01-15');
  assert.ok(fristen.some((f) => f.art === 'nachfrist' && f.bis === '2027-03-31'));
  assert.ok(!fristen.some((f) => /Studiengangwechsel|Prüfungstermine/.test(f.titel)));
});

test('Zusammenführen: nur kommende Fristen, Betrag, manuelle bleiben', () => {
  const alt = { fristen: [{ id: 'pa-wise', manuell: true, art: 'pruefungsanmeldung', titel: 'Prüfungsanmeldung', von: '2026-11-16', bis: '2026-12-06' }], hinweise: [] };
  const d = zusammenfuehren(parseSemester(SEITE), parseBeitrag(BEITRAG), alt, '2026-11-04');
  assert.ok(!d.fristen.some((f) => f.bis < '2026-11-04'));
  assert.equal(d.fristen[0].id, 'pa-wise');
  assert.equal(d.fristen.find((f) => f.id === 'tu-rm-2027-03-15').betrag, '402,68 €');
  assert.deepEqual(d.semester.map((s) => s.name), ['WiSe 2026/27', 'SoSe 2027']);
  assert.doesNotMatch(d._hinweis, /BEISPIEL/);
});

test('10 Tage vorher: Rückmeldung an alle, Klausur nur an den Kurs, je einmal', () => {
  const fristen = [
    { id: 'tu-rm-2027-03-15', art: 'rueckmeldung', titel: 'Rückmeldung für SoSe 2027', von: '2027-01-15', bis: '2027-03-15', betrag: '402,68 €' },
    { id: 'tu-vl-ende', art: 'semester', titel: 'Letzter Vorlesungstag', von: '2027-03-10', bis: '2027-03-10' },
  ];
  const klausuren = [
    { id: 'kl-mw3', kurs: 'MW3', titel: 'Materialwissenschaft III', datum: '2027-03-12', start: '09:00', ende: '11:20', ort: 'L402/201', status: 'vorlaeufig' },
    { id: 'kl-tm', kurs: 'TM', titel: 'Technische Mechanik', datum: '2027-04-20', start: '09:00' },
    { id: 'kl-bio', kurs: 'Bio', titel: 'Biologie', datum: null },
  ];
  const jetzt = berlin('2027-03-06', '12:00');
  const r = wichtige({ fristen, klausuren }, {}, jetzt);
  assert.equal(r.mitteilungen.length, 2);
  const rm = r.mitteilungen.find((m) => /Rückmeldung/.test(m.titel));
  assert.equal(rm.kurse, undefined);
  assert.match(rm.titel, /endet in 10 Tagen/);
  assert.match(rm.text, /402,68 €/);
  const kl = r.mitteilungen.find((m) => /Klausur/.test(m.titel));
  assert.deepEqual(kl.kurse, ['MW3']);
  assert.match(kl.text, /09:00–11:20 Uhr · L402\/201/);
  assert.match(kl.text, /vorläufig/);
  // zweiter Lauf: nichts doppelt; Klausur verschoben → neu
  assert.equal(wichtige({ fristen, klausuren }, r.stand, jetzt + 3600e3).mitteilungen.length, 0);
  const verschoben = klausuren.map((k) => (k.id === 'kl-mw3' ? { ...k, datum: '2027-03-13' } : k));
  assert.equal(wichtige({ fristen, klausuren: verschoben }, r.stand, jetzt + 3600e3).mitteilungen.length, 1);
  // mehr als 10 Tage vorher: noch nichts
  assert.equal(wichtige({ fristen, klausuren }, {}, berlin('2027-03-01', '12:00')).mitteilungen.length, 0);
});

test('Deutsche Zeit wird richtig umgerechnet', () => {
  assert.equal(new Date(berlin('2027-03-15', '23:59')).toISOString(), '2027-03-15T22:59:00.000Z');
  assert.equal(new Date(berlin('2027-07-15', '09:00')).toISOString(), '2027-07-15T07:00:00.000Z');
});
