import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gp2Anpassen, termineAm, buildCalendar } from '../public/js/ics.js';
import { kurseFuer, gp2GruppeFuer } from '../lib/belegung.js';

const plan = JSON.parse(readFileSync(new URL('../public/data/gp2-plan.json', import.meta.url)));
const termine = JSON.parse(readFileSync(new URL('../public/data/termine.json', import.meta.url)));

test('Gruppe 3 (Dienstag): eigene Versuche statt allgemeinem Praktikum', () => {
  const t = gp2Anpassen(termine, plan, '3');
  const gp = t.vorlesungen.filter((v) => v.kurs === 'Gp' && v.typ !== 'Einführung');
  assert.deepEqual(gp.map((v) => `${v.von} ${v.titel}`), [
    '2026-10-27 GP II: CALPHAD', '2026-11-03 GP II: XRD an Pulvern', '2026-11-17 GP II: Metallographie',
    '2026-12-01 GP II: Wärmeleitung', '2026-12-08 GP II: XRD an Pulvern', '2026-12-15 GP II: DSC', '2027-01-19 GP II: AFM',
  ]);
  assert.match(gp[0].hinweis, /nach Zeitplan vom 11\.11\.2026 an diesem Tag/);
  assert.equal(gp[0].start, '14:20', 'CALPHAD dienstags 14:20');
  assert.equal(termineAm(t, '2026-11-10').filter((v) => v.kurs === 'Gp').length, 0, 'Dienstag ohne Versuch ist frei');
  assert.equal(termineAm(t, '2026-11-04').filter((v) => v.kurs === 'Gp').length, 0, 'kein Mittwochstermin');
  const ics = buildCalendar({ termine: t, events: [] }, { nur: 'vorlesungen' });
  assert.match(ics, /SUMMARY:GP II: CALPHAD \(Versuch\)/);
});

test('Gruppe 14 (Mittwoch): eigene Versuche, XRD ausnahmsweise dienstags, CALPHAD mittwochs 13:30', () => {
  const t = gp2Anpassen(termine, plan, '14');
  const gp = t.vorlesungen.filter((v) => v.kurs === 'Gp' && v.typ === 'Versuch');
  assert.deepEqual(gp.map((v) => `${v.tag} ${v.von} ${v.titel}`), [
    'Mi 2026-10-28 GP II: AFM', 'Di 2026-11-17 GP II: XRD an Pulvern', 'Mi 2026-11-25 GP II: CALPHAD',
    'Mi 2026-12-09 GP II: Metallographie', 'Mi 2027-01-13 GP II: DSC', 'Mi 2027-01-27 GP II: Wärmeleitung',
  ]);
  assert.equal(gp.find((v) => v.titel.includes('CALPHAD')).start, '13:30');
  assert.equal(termineAm(t, '2026-11-17').filter((v) => v.kurs === 'Gp').length, 1, 'XRD am Dienstag erscheint');
  assert.equal(t.vorlesungen.filter((v) => v.kurs === 'Gp' && v.typ === 'Praktikum').length, 0, 'kein allgemeiner Praktikumstermin mehr');
});

test('Belegung je Zugang', () => {
  assert.equal(kurseFuer('eddi'), null);
  assert.equal(kurseFuer('Eddi'), null);
  assert.ok(kurseFuer('Noah').includes('3D') && kurseFuer('Noah').includes('Sw'));
  assert.ok(kurseFuer('Paul H.').includes('Bio'));
  assert.ok(kurseFuer('Nora').includes('MW5') && !kurseFuer('Nora').includes('3D'));
  assert.deepEqual(kurseFuer('Ben'), ['MW3', 'M3', 'Me', 'Gp', 'TM']);
  assert.equal(gp2GruppeFuer('Paul S.'), '2');
  assert.equal(kurseFuer('unbekannt'), null);
});

test('Kalender-Abo mit GP-II-Gruppe', async () => {
  const { GET } = await import('../api/calendar.js');
  const ics = await (await GET(new Request('https://x/api/calendar?gp2=5&nur=vorlesungen'))).text();
  assert.match(ics, /GP II: AFM/);
  assert.match(ics, /Zeitplan vom 11\.11\.2026/);
  const ohne = await (await GET(new Request('https://x/api/calendar?nur=vorlesungen'))).text();
  assert.doesNotMatch(ohne, /GP II: AFM/);
});

test('Biologie, Schwedisch, Thermodynamik I und Mathe II nur für einzelne Zugänge', async () => {
  const { verborgenFuer } = await import('../lib/belegung.js');
  const { empfaengt } = await import('../api/push-send.js');
  assert.deepEqual(verborgenFuer('eddi'), ['Bio', 'Sw']);
  assert.deepEqual(verborgenFuer('Paul H.'), ['Sw', 'TD', 'M2', 'BM']);
  assert.deepEqual(verborgenFuer('Noah'), ['Bio', 'TD', 'M2', 'BM']);
  assert.equal(await empfaengt({ nutzer: 'eddi' }, ['Bio'], async () => null), false);
  assert.equal(await empfaengt({ nutzer: 'Paul H.' }, ['Bio'], async () => ({ kurse: ['Bio'] })), true);
});
