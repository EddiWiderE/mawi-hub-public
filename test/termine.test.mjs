import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pruefeTermin, darfLoeschen, alsEvents } from '../lib/termine.js';
import { einzelEvent } from '../public/js/ics.js';

const jetzt = new Date('2026-11-04T12:00:00Z').getTime();

test('Termin melden: Eingaben werden geprüft', () => {
  assert.match(pruefeTermin({ titel: 'x', datum: '2026-11-10' }, 'Noah', jetzt).fehler, /Titel/);
  assert.match(pruefeTermin({ titel: 'Lerngruppe', datum: 'morgen' }, 'Noah', jetzt).fehler, /Datum/);
  assert.match(pruefeTermin({ titel: 'Lerngruppe', datum: '2026-10-01' }, 'Noah', jetzt).fehler, /Vergangenheit/);
  const { termin } = pruefeTermin({ titel: '  Lerngruppe MaWi III  ', datum: '2026-11-10', start: '18:00', ende: '17:00', ort: 'L2|01', art: 'Treffen', boese: '<x>' }, 'Noah', jetzt);
  assert.equal(termin.titel, 'Lerngruppe MaWi III');
  assert.equal(termin.start, '18:00');
  assert.equal(termin.ende, '', 'Ende vor Beginn wird verworfen');
  assert.equal(termin.art, 'Treffen');
  assert.equal(termin.von, 'Noah');
  assert.equal(termin.boese, undefined);
});

test('Löschen nur durch Ersteller oder Eddi', () => {
  const t = { von: 'Noah' };
  assert.ok(darfLoeschen(t, 'Noah'));
  assert.ok(darfLoeschen(t, 'eddi'));
  assert.ok(!darfLoeschen(t, 'Nora'));
});

test('Ganztägige Termine im Kalender', () => {
  const [e] = alsEvents([{ id: 'ev-n-1', titel: 'Fachschaftsparty', datum: '2026-11-20', start: '', von: 'Nora' }], jetzt);
  assert.equal(e.ganztags, true);
  const ics = einzelEvent(e, 'Mawi-Event').join('\n');
  assert.match(ics, /DTSTART;VALUE=DATE:20261120/);
  assert.match(ics, /DTEND;VALUE=DATE:20261121/);
  assert.match(ics, /gemeldet von Nora/);
  assert.equal(alsEvents([{ id: 'a', titel: 'alt', datum: '2026-10-01', von: 'x' }], jetzt).length, 0);
});
