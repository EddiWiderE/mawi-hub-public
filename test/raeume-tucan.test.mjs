import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseErgebnis, tucanRef, raumAus } from '../scripts/raeume-tucan.mjs';

test('TUCaN-Gebäudename → TU-Kürzel', () => {
  assert.equal(tucanRef('L201'), 'L2|01');
  assert.equal(tucanRef('S101'), 'S1|01');
  assert.equal(tucanRef('Darmstadtium'), null);
});

test('Ergebnistabelle der Raumsuche lesen', () => {
  // Aufbau wie in TUCaN (Stand 11/2026)
  const html = `<table><tr><th>Standort / Beschreibung</th><th>Gelände</th><th>Gebäude | Raum</th><th>Beschreibung</th><th>Raumtyp</th><th>Plätze</th><th></th></tr>
    <tr><td>Darmstadt</td><td>L</td><td>L201 | L201/128</td><td>Seminarraum (Fachbereich/Institut)</td><td>24</td><td><a href="/scripts/mgrqispi.dll?APPNAME=CampusNet&amp;PRGNAME=SCHEDULER&amp;ARGUMENTS=-N000000000000001,-N000385,-A09.11.2026,-A,-N1,-N335533343115">Termine</a></td><td></td></tr>
    <tr><td colspan="7">FB11Mat</td></tr>
    <tr><td>Darmstadt</td><td>L</td><td>L201 | L201/77</td><td>Seminarraum (Fachbereich/Institut)</td><td>48</td><td>Termine</td><td></td></tr></table>`;
  const r = parseErgebnis(html, 'https://www.tucan.tu-darmstadt.de/scripts/mgrqispi.dll');
  assert.equal(r.length, 2);
  assert.deepEqual({ ...r[0], termine: undefined }, { tucan: 'L201/128', gebaeude: 'L2|01', gelaende: 'L', typ: 'Seminarraum (Fachbereich/Institut)', name: undefined, plaetze: 24, termine: undefined });
  assert.match(r[0].termine, /PRGNAME=SCHEDULER&ARGUMENTS=-N000000000000001,-N000385,-A,-A,-N1,-N335533343115$/);
  assert.equal(r[1].plaetze, 48);
  const mitName = parseErgebnis('<tr><td>Darmstadt</td><td>L</td><td>L402 | L402/1</td><td>Hörsaal 1</td><td>Hörsaal (ZKS)</td><td>400</td><td>Termine</td></tr>');
  assert.equal(mitName[0].name, 'Hörsaal 1');
  assert.equal(mitName[0].typ, 'Hörsaal (ZKS)');
  assert.equal(mitName[0].plaetze, 400);
});

test('Raumnummer aus dem TUCaN-Namen', () => {
  assert.equal(raumAus('S208/171 - ggf. Baulärm - keine Prüfungen'), '171');
  assert.equal(raumAus('L101/24K'), '24K');
  assert.equal(raumAus('L402/Foyer_73.1'), 'Foyer_73.1');
  assert.equal(raumAus('Darmstadtium'), null);
});
