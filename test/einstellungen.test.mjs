import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nachrichtText } from '../scripts/moodle-sync.mjs';
import { empfaengt } from '../api/push-send.js';
import { pruefeEinstellungen } from '../lib/store.js';
import { GET as kalender } from '../api/calendar.js';

test('Mitteilung nennt betroffene Kurse', () => {
  const m = nachrichtText({ neueDateien: [{ kurs: 'Ph', name: 'a.pdf' }, { kurs: 'Ma', name: 'b.pdf' }], neueAufgaben: [{ kurs: 'Ph', titel: 'Blatt 1' }], neueNachrichten: [] });
  assert.deepEqual([...m.kurse].sort(), ['Ma', 'Ph']);
});

test('Push nur an Nutzer mit passenden Kursen', async () => {
  const einst = { greta: { kurse: ['MW3'] }, ben: { kurse: null }, nora: {} };
  const von = async (n) => einst[n] || null;
  assert.equal(await empfaengt({ nutzer: 'greta' }, ['3D'], von), false);
  assert.equal(await empfaengt({ nutzer: 'greta' }, ['3D', 'MW3'], von), true);
  assert.equal(await empfaengt({ nutzer: 'ben' }, ['3D'], von), true);
  assert.equal(await empfaengt({ nutzer: 'nora' }, ['3D'], von), true);
  assert.equal(await empfaengt({}, ['3D'], von), true);
  assert.equal(await empfaengt({ nutzer: 'greta' }, undefined, von), true);
});

test('Einstellungen werden geprüft', () => {
  assert.deepEqual(pruefeEinstellungen({ akzent: 'kupfer', animation: false, kurse: ['MW3', '<x>', 'TM'], boese: 1 }), { akzent: 'kupfer', animation: false, kurse: ['MW3', 'TM'] });
  assert.deepEqual(pruefeEinstellungen({ akzent: 'X;drop', kurse: null }), { kurse: null });
  assert.deepEqual(pruefeEinstellungen(), {});
});

test('Kalender-Abo filtert nach Kursen', async () => {
  const alle = await (await kalender(new Request('https://x/api/calendar'))).text();
  const nurTM = await (await kalender(new Request('https://x/api/calendar?kurse=TM'))).text();
  const n = (s) => (s.match(/BEGIN:VEVENT/g) || []).length;
  assert.ok(n(nurTM) > 0 && n(nurTM) < n(alle));
});
