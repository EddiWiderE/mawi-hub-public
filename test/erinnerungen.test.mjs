import { test } from 'node:test';
import assert from 'node:assert/strict';
import { faellige } from '../scripts/erinnerungen.mjs';

const jetzt = new Date('2026-11-04T12:00:00Z').getTime();
const A = (id, kurs, tage) => ({ id, kurs, titel: `Blatt ${id}`, abgabe: new Date(jetzt + tage * 864e5).toISOString() });

test('Erinnerung genau einmal, 3 Tage vorher, je Kurs', () => {
  const aufgaben = [A('1', 'Gp', 2.5), A('2', 'Gp', 1), A('3', 'M3', 5), A('4', 'TM', -1), A('5', 'Me', 0.5)];
  const r1 = faellige(aufgaben, {}, jetzt);
  assert.deepEqual(r1.mitteilungen.map((m) => m.kurse[0]).sort(), ['Gp', 'Me']);
  const gp = r1.mitteilungen.find((m) => m.kurse[0] === 'Gp');
  assert.match(gp.titel, /2 Abgaben/);
  assert.match(gp.text, /Gp: Blatt 2/);
  assert.match(r1.mitteilungen.find((m) => m.kurse[0] === 'Me').titel, /morgen/);
  // zweiter Lauf: nichts doppelt
  assert.equal(faellige(aufgaben, r1.stand, jetzt + 3600e3).mitteilungen.length, 0);
  // Termin verschoben → neue Erinnerung
  const verschoben = aufgaben.map((a) => (a.id === '1' ? { ...a, abgabe: new Date(jetzt + 2.8 * 864e5).toISOString() } : a));
  assert.equal(faellige(verschoben, r1.stand, jetzt + 3600e3).mitteilungen.length, 1);
});
