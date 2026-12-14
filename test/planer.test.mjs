import test from 'node:test';
import assert from 'node:assert/strict';
import { gruppieren, planen } from '../public/js/planer.js';
import { pruefeEinstellungen } from '../lib/store.js';

const K = [
  { id: 'a1', kurs: 'A', titel: 'Fach A', termin: '1. Termin', datum: '2027-02-15' },
  { id: 'a2', kurs: 'A', titel: 'Fach A', termin: '2. Termin', datum: '2027-03-20' },
  { id: 'b1', kurs: 'B', titel: 'Fach B', termin: '1. Termin', datum: '2027-02-16' },
  { id: 'c1', kurs: 'C', titel: 'Fach C', datum: null },
];
const pruef = (extra = {}) => gruppieren(K, '2027-01-01').map((p) => ({ ...p, wahl: 'auto', lerntage: 10, gruppe: p.kurs === 'A' ? 'X' : 'Y', ...extra[p.key] }));

test('Planer: Module zusammenfassen, ohne Datum weglassen', () => {
  const g = gruppieren(K, '2027-01-01');
  assert.deepEqual(g.map((p) => [p.key, p.optionen.length]), [['A', 2], ['B', 1]]);
});

test('Planer: viel Lernzeit legt A auf den 2. Termin', () => {
  const r = planen(pruef(), { modus: 'lernzeit', start: '2027-02-01' });
  assert.ok(r.ok);
  assert.equal(r.ergebnis.find((e) => e.key === 'A').option.id, 'a2');
  assert.equal(r.ergebnis.find((e) => e.key === 'B').freieTage, 10); // braucht 10, der Rest geht an A
  assert.equal(r.ergebnis.find((e) => e.key === 'A').option.datum, '2027-03-20');
});

test('Planer: Sperrzeit und fester Termin werden beachtet', () => {
  const r = planen(pruef(), { modus: 'lernzeit', start: '2027-02-01', sperren: [{ von: '2027-03-15', bis: '2027-03-25' }] });
  assert.equal(r.ergebnis.find((e) => e.key === 'A').option.id, 'a1'); // 2. Termin liegt im Urlaub
  const fest = planen(pruef({ A: { wahl: 'a1' } }), { modus: 'lernzeit', start: '2027-02-01' });
  assert.equal(fest.ergebnis.find((e) => e.key === 'A').option.id, 'a1');
  const nix = planen(pruef({ A: { wahl: 'aus' }, B: { wahl: 'aus' } }), {});
  assert.equal(nix.ok, false);
});

test('Planer: Lerntage im Urlaub zählen nicht', () => {
  const r = planen(pruef({ A: { wahl: 'aus' } }), { start: '2027-02-01', sperren: [{ von: '2027-02-01', bis: '2027-02-10' }] });
  assert.equal(r.ergebnis[0].freieTage, 5); // 11.–15.02.
});

test('Planer: Klausur nur im Urlaub → Konflikt, Rest wird trotzdem geplant', () => {
  const r = planen(pruef({ A: { wahl: 'a2' } }), { start: '2027-02-01', sperren: [{ von: '2027-03-15', bis: '2027-03-25' }] });
  assert.ok(r.ok);
  assert.deepEqual(r.konflikte.map((k) => k.key), ['A']);
  assert.deepEqual(r.ergebnis.map((e) => e.key), ['B']);
});

test('Planer: Klausuren am Folgetag teilen sich die Lernzeit davor', () => {
  const K2 = [{ id: 'x', kurs: 'X', titel: 'X', datum: '2027-03-08' }, { id: 'y', kurs: 'Y', titel: 'Y', datum: '2027-03-09' }];
  const p = gruppieren(K2, '2027-01-01').map((q) => ({ ...q, wahl: 'auto', lerntage: 10, gruppe: 'G' }));
  const r = planen(p, { start: '2027-02-17' }); // 19 freie Tage bis 07.03.
  assert.deepEqual(r.ergebnis.map((e) => e.freieTage), [10, 9]);
});

test('Klausurplan im Konto: nur gültige Felder werden gespeichert', () => {
  const { klausurplan: k } = pruefeEinstellungen({ klausurplan: {
    t: 5, modus: 'frueh', start: '2027-02-01', boese: 1,
    pruef: { MW3: { wahl: 'kl-mw3', lerntage: 999, gruppe: 'MaWi', x: 1 }, '<b>': { wahl: 'a' } },
    eigene: [{ id: 'eigen-1', titel: 'Physik', d1: '2027-03-01', d2: 'kaputt', lerntage: 4, gruppe: 'Sonstiges' }, { id: 'x', d1: '2027-03-01' }],
    sperren: [{ von: '2027-03-10', bis: '2027-03-12', grund: 'Urlaub' }, { von: 'nie', bis: '2027-01-01' }],
  } });
  assert.deepEqual(k, { t: 5, modus: 'frueh', start: '2027-02-01', pruef: { MW3: { wahl: 'kl-mw3', lerntage: 60, gruppe: 'MaWi' } },
    eigene: [{ id: 'eigen-1', titel: 'Physik', d1: '2027-03-01', d2: null, lerntage: 4, gruppe: 'Sonstiges' }], sperren: [{ von: '2027-03-10', bis: '2027-03-12', grund: 'Urlaub' }] });
});
