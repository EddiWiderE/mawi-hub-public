import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pruefeEinstellungen, pruefeBaum } from '../lib/store.js';

test('Baumschmuck: nur bekannte Typen, gültige Farben und Positionen', () => {
  const b = pruefeBaum({
    t: 5, spitze: 'stroh', lichter: 'bunt',
    deko: [
      { t: 'kugel', c: '#b3121f', p: [0.1234567, 1, -0.5] },
      { t: 'kugel', c: 'javascript:alert(1)', p: [0, 1, 0] },
      { t: 'bombe', p: [0, 0, 0] },
      { t: 'orange', p: [0, Infinity, 0] },
      { t: 'zimt', p: [0, 1] },
    ],
  });
  assert.equal(b.spitze, 'stroh');
  assert.equal(b.lichter, 'bunt');
  assert.deepEqual(b.deko, [{ t: 'kugel', c: '#b3121f', p: [0.123, 1, -0.5] }, { t: 'kugel', p: [0, 1, 0] }]);
  assert.equal(pruefeBaum({ spitze: 'x', lichter: 'y' }).spitze, 'stern');
  assert.equal(pruefeBaum({ deko: Array.from({ length: 500 }, () => ({ t: 'kugel', p: [0, 1, 0] })) }).deko.length, 120);
});

test('Einstellungen: Baum und Schneefall werden übernommen', () => {
  const e = pruefeEinstellungen({ schnee: false, baum: { deko: [] }, fremd: 1 });
  assert.equal(e.schnee, false);
  assert.deepEqual(e.baum.deko, []);
  assert.equal(e.fremd, undefined);
});

test('Einstellungen: Schneemenge nur kurz oder viel', () => {
  assert.equal(pruefeEinstellungen({ schneeMenge: 'kurz' }).schneeMenge, 'kurz');
  assert.equal(pruefeEinstellungen({ schneeMenge: 'viel' }).schneeMenge, 'viel');
  assert.equal(pruefeEinstellungen({ schneeMenge: 'lawine' }).schneeMenge, undefined);
});
