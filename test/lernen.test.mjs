import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mischen, pruefeFortschritt } from '../lib/lernen.js';

test('Fortschritt wird geprüft', () => {
  const p = pruefeFortschritt({
    karten: { 'MW3-13': { i: 3, e: 2.5, f: 5, n: 2, t: 10, boese: 'x' }, 'x<y>': { t: 1 }, 'MW3-14': { i: 1 } },
    aufgaben: { 'leer-cv': { r: 1, v: 2, z: 1, t: 4 }, '../a': { t: 1 } },
    tage: { '2026-10-14': 12, nein: 3 },
  });
  assert.deepEqual(p.karten, { 'MW3-13': { i: 3, e: 2.5, f: 5, n: 2, t: 10 } });
  assert.deepEqual(Object.keys(p.aufgaben), ['leer-cv']);
  assert.deepEqual(p.tage, { '2026-10-14': 12 });
  assert.equal(pruefeFortschritt({ karten: { 'MW3-1': { e: 99, t: 1 } } }).karten['MW3-1'].e, 3, 'Werte werden begrenzt');
});

test('Zwei Geräte: neuerer Eintrag gewinnt', () => {
  const handy = { karten: { 'MW3-1': { i: 1, t: 100 }, 'MW3-2': { i: 5, t: 300 } }, tage: { '2026-10-14': 5 } };
  const laptop = { karten: { 'MW3-1': { i: 3, t: 200 }, 'MW3-2': { i: 2, t: 100 }, 'MW3-3': { i: 1, t: 50 } }, tage: { '2026-10-14': 3 } };
  const m = mischen(handy, laptop);
  assert.equal(m.karten['MW3-1'].i, 3);
  assert.equal(m.karten['MW3-2'].i, 5);
  assert.equal(m.karten['MW3-3'].i, 1);
  assert.equal(m.tage['2026-10-14'], 5);
});

test('Lerndaten MaWi III sind vollständig', () => {
  const d = JSON.parse(readFileSync(new URL('../public/data/lernen-mw3.json', import.meta.url)));
  assert.equal(d.karten.length, 110);
  assert.ok(d.karten.every((k) => k.frage && k.antwort && k.neu >= 0 && k.neu <= 6 && k.ges >= k.neu));
  assert.equal(d.karten.find((k) => k.nr === 13).neu, 6);
  assert.ok(d.aufgaben.length >= 30);
  for (const a of d.aufgaben) {
    if (a.typ === 'zahl') assert.ok(Number.isFinite(a.wert) && a.toleranz > 0, a.id);
    if (a.typ === 'mc') assert.ok(a.optionen[a.richtig], a.id);
  }
});

test('GP-II-Quizstände werden geprüft und zusammengeführt', () => {
  const p = pruefeFortschritt({ quiz: { gp2_tracker_xrd: { d: '{"known":[1,2]}', t: 5 }, gp2_tracker_dsc: { d: 'kein json', t: 5 }, fremd: { d: '{}', t: 1 } } });
  assert.deepEqual(Object.keys(p.quiz), ['gp2_tracker_xrd']);
  const m = mischen({ quiz: { gp2_tracker_xrd: { d: '{"a":1}', t: 9 } }, karten: {} }, { quiz: { gp2_tracker_xrd: { d: '{"a":0}', t: 3 }, gp2_tracker_afm: { d: '{}', t: 1 } } });
  assert.equal(m.quiz.gp2_tracker_xrd.d, '{"a":1}');
  assert.ok(m.quiz.gp2_tracker_afm);
  assert.ok(mischen({ quiz: { gp2_tracker_xrd: { d: '{}', t: 1 } } }, { karten: {} }).quiz.gp2_tracker_xrd, 'fehlendes quiz löscht nichts');
});
