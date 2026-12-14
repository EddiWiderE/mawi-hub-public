import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planen, sicherheit, zahlLesen, zahlRichtig, formatiere, relevanz } from '../public/js/lernen.js';

const T = new Date('2026-10-14T12:00:00').getTime();
const TAG = 864e5;

test('Neue Karte: Nochmal kommt gleich wieder, Gut morgen, Leicht in 3 Tagen', () => {
  const k = { neu: 0 };
  assert.equal(planen(null, 1, k, T).f, T + 60e3);
  assert.equal(planen(null, 3, k, T).i, 1);
  assert.equal(planen(null, 4, k, T).i, 3);
});

test('Klausurrelevante Karten kommen öfter', () => {
  const s = { i: 10, e: 2.5, n: 3, l: 0, s: 3, f: T, t: T - 10 * TAG };
  const selten = planen(s, 3, { neu: 0 }, T).i;
  const oft = planen(s, 3, { neu: 6 }, T).i;
  assert.equal(selten, 25);
  assert.ok(oft < selten && oft === 16, `${oft}`);
});

test('Vergessen setzt zurück und senkt den Faktor', () => {
  const s = planen({ i: 20, e: 2.5, n: 5, l: 0 }, 1, { neu: 3 }, T);
  assert.equal(s.i, 0);
  assert.equal(s.l, 1);
  assert.equal(s.e, 2.3);
  assert.ok(sicherheit(s) < 0.2);
  assert.ok(sicherheit({ n: 4, i: 25, s: 3 }) === 1);
});

test('Zahleneingaben werden verstanden', () => {
  assert.equal(zahlLesen('8,4·10^-4'), 8.4e-4);
  assert.equal(zahlLesen('8.4e-4'), 8.4e-4);
  assert.equal(zahlLesen('−50 MPa'), -50);
  assert.equal(zahlLesen('2,49 Å'), 2.49);
  assert.equal(zahlLesen('4·10^{-7}'), 4e-7);
  assert.equal(zahlLesen('abc'), null);
  assert.ok(zahlRichtig(0.67, 0.671, 0.03));
  assert.ok(!zahlRichtig(0.6, 0.671, 0.03));
  assert.ok(zahlRichtig(-50, -50, 0.01));
});

test('Formatierung und Relevanzstufen', () => {
  assert.equal(formatiere('a\n• V_{O}^{••}\n• **b**'), '<p>a</p><ul><li>V<sub>O</sub><sup>••</sup></li><li><b>b</b></li></ul>');
  assert.equal(formatiere('<script>'), '<p>&lt;script&gt;</p>');
  assert.equal(relevanz({ neu: 6, ges: 8 }).stufe, 'hoch');
  assert.equal(relevanz({ neu: 0, ges: 0 }).stufe, 'nie');
});
