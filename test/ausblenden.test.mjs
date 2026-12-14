import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ausblender } from '../lib/ausblenden.js';

test('Ausblenden per Muster', () => {
  const a = ausblender(['mawicloud/MaWi III/Skript/Vorl-*-WS2010.pdf', 'cloud/Statistik/Folien (einzeln je Video)/*']);
  assert.ok(a('mawicloud/MaWi III/Skript/Vorl-3-WS2010.pdf'));
  assert.ok(!a('mawicloud/MaWi III/Skript/Vorl-3 (WS 1920).pdf'));
  assert.ok(a('cloud/Statistik/Folien (einzeln je Video)/abschnitt_i_1.pdf'));
  assert.ok(!a('cloud/Statistik/Folien (einzeln je Video)/x/tiefer.pdf'), '* geht nicht über Ordnergrenzen');
  assert.ok(!a('cloud/Statistik/Folien gesamt.pdf'));
});
