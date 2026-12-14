import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAdressen, parseOsm, normRef } from '../scripts/gebaeude.mjs';

test('Gebäude-Kürzel normalisieren', () => {
  assert.equal(normRef('L2|01'), 'L2|01');
  assert.equal(normRef('S1 | 01'), 'S1|01');
  assert.equal(normRef('Karolinenplatz 5'), null);
});

test('TU-Adressliste lesen', () => {
  const html = '<table><tr><td>S1|01</td><td>Karolinenplatz 5<br>64289 Darmstadt</td></tr><tr><td>W1|06</td><td>Prüfhalle Hochspannungstrasse (GIL-Halle)<br>Flughafenstraße 23<br>64347 Griesheim</td></tr><tr><td>S3|12</td><td>64283 Darmstadt</td></tr></table>';
  const a = parseAdressen(html);
  assert.equal(a['S1|01'].adresse, 'Karolinenplatz 5, 64289 Darmstadt');
  assert.equal(a['W1|06'].adresse, 'Flughafenstraße 23, 64347 Griesheim');
  assert.equal(a['W1|06'].zusatz, 'Prüfhalle Hochspannungstrasse (GIL-Halle)');
  assert.equal(a['S3|12'].adresse, '64283 Darmstadt');
});

test('OSM: Umriss, Mittelpunkt, Eingänge und Räume je Gebäude', () => {
  const g = (lat, lon) => ({ lat, lon });
  const osm = parseOsm({ elements: [
    { type: 'way', id: 1, tags: { building: 'university', ref: 'L2|01', name: 'Chemie', 'building:levels': '4' }, geometry: [g(49.86, 8.68), g(49.86, 8.681), g(49.861, 8.681), g(49.86, 8.68)] },
    { type: 'way', id: 2, tags: { building: 'yes', ref: 'L2|01' }, geometry: [g(49.861, 8.68), g(49.861, 8.6805), g(49.8615, 8.6805)] },
    { type: 'node', id: 3, lat: 49.86, lon: 8.6805, tags: { entrance: 'main', wheelchair: 'yes' } },
    { type: 'node', id: 4, lat: 49.9, lon: 8.7, tags: { entrance: 'yes' } },
    { type: 'way', id: 5, center: { lat: 49.8605, lon: 8.6806 }, tags: { indoor: 'room', ref: '77', level: '0' } },
  ] });
  const l = osm['L2|01'];
  assert.equal(l.name, 'Chemie');
  assert.equal(l.stockwerke, 4);
  assert.equal(l.umrisse.length, 2);
  assert.ok(l.lat > 49.86 && l.lat < 49.8615);
  assert.deepEqual(l.eingaenge, [{ lat: 49.86, lon: 8.6805, art: 'main', name: undefined, rollstuhl: 'yes' }]);
  assert.deepEqual(l.raeume, [{ ref: '77', name: undefined, ebene: '0', lat: 49.8605, lon: 8.6806 }]);
});
