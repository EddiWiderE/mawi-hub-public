import { test } from 'node:test';
import assert from 'node:assert/strict';
import { raeumeIn, geschoss, ausSchluessel, raumSchluessel, zielpunkt } from '../public/js/raum.js';

test('Raumangaben aus dem Stundenplan erkennen', () => {
  const f = (s) => raeumeIn(s).map(raumSchluessel);
  assert.deepEqual(f('L201/128'), ['L2|01 128']);
  assert.deepEqual(f('L2|01, 161'), ['L2|01 161']);
  assert.deepEqual(f('L2|07 (M³), 216'), ['L2|07 216']);
  assert.deepEqual(f('S2|08 171'), ['S2|08 171']);
  assert.deepEqual(f('S101/A1'), ['S1|01 A1']);
  assert.deepEqual(f('L202/C8'), ['L2|02 C8']);
  assert.deepEqual(f('L301/A92'), ['L3|01 A92']);
  assert.deepEqual(f('Computer Pool (L2|01, 227)'), ['L2|01 227']);
  assert.deepEqual(f('L402/1 + L402/2'), ['L4|02 1', 'L4|02 2']);
  assert.deepEqual(f('L201/201, dann Labor'), ['L2|01 201']);
  assert.deepEqual(f('L2|01'), ['L2|01']);
  assert.deepEqual(f('online'), []);
});

test('Stockwerk und Link-Schlüssel', () => {
  assert.equal(geschoss('128'), '1. Obergeschoss');
  assert.equal(geschoss('077'), 'Erdgeschoss');
  assert.equal(geschoss('77'), null);
  assert.equal(geschoss('A1'), null);
  assert.deepEqual(ausSchluessel(encodeURIComponent('L2|01 128')), { gebaeude: 'L2|01', raum: '128' });
});

test('Routenziel: Haupteingang vor Gebäudemitte', () => {
  assert.deepEqual(zielpunkt({ lat: 1, lon: 2, eingaenge: [{ lat: 3, lon: 4, art: 'service' }, { lat: 5, lon: 6, art: 'main' }] }), { lat: 5, lon: 6, eingang: true });
  assert.deepEqual(zielpunkt({ lat: 1, lon: 2 }), { lat: 1, lon: 2, eingang: false, ungefaehr: false });
  assert.equal(zielpunkt({ lat: 1, lon: 2, ungefaehr: true }).ungefaehr, true);
  assert.equal(zielpunkt(undefined), null);
});

import { pruefeWeg, darfLoeschenWeg } from '../lib/wege.js';
test('Wegbeschreibung prüfen', () => {
  assert.equal(pruefeWeg({ raum: 'quatsch', text: 'lang genug text' }, 'eddi').fehler, 'Unbekannter Raum.');
  assert.match(pruefeWeg({ raum: 'L201/128', text: 'kurz' }, 'eddi').fehler, /mind/);
  const r = pruefeWeg({ raum: 'L201/128', text: 'Haupteingang, Treppe rechts, 1. OG links\n<b>x</b>' }, 'Noah');
  assert.equal(r.raum, 'L2|01 128');
  assert.equal(r.weg.von, 'Noah');
  assert.ok(r.weg.text.includes('\n'));
  assert.ok(darfLoeschenWeg(r.weg, 'Noah') && darfLoeschenWeg(r.weg, 'eddi') && !darfLoeschenWeg(r.weg, 'Nora'));
});

import { routenLinks } from '../public/js/raum.js';
test('Vierstellige Räume und Route ohne Koordinaten', () => {
  assert.deepEqual(raeumeIn('S2|02 C110').map(raumSchluessel), ['S2|02 C110']);
  assert.deepEqual(raeumeIn('L1|01/1012').map(raumSchluessel), ['L1|01 1012']);
  const l = routenLinks(undefined, undefined, 'TU S4|07', 'Poststraße 5, 64293 Darmstadt');
  assert.match(l.google, /destination=Poststra%C3%9Fe%205/);
  assert.match(l.osm, /search\?query=/);
});
