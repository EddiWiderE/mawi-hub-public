// Kalender-Abo (webcal) für Google/Apple/Outlook: /api/calendar?token=...&nur=klausuren
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildCalendar, gp2Anpassen } from '../public/js/ics.js';
import { createStore } from '../lib/store.js';
import { alsEvents } from '../lib/termine.js';

const load = (name) => JSON.parse(readFileSync(join(process.cwd(), 'public', 'data', name), 'utf8'));

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const nur = params.get('nur') || undefined;
  const auswahl = params.get('kurse') ? params.get('kurse').split(',') : null;
  const gruppe = /^[0-9A-Za-z]{1,4}$/.test(params.get('gp2') || '') ? params.get('gp2') : null;
  const termine = gp2Anpassen(load('termine.json'), gruppe ? load('gp2-plan.json') : null, gruppe);
  if (auswahl) {
    termine.vorlesungen = termine.vorlesungen.filter((v) => auswahl.includes(v.kurs));
    termine.klausuren = termine.klausuren.filter((k) => auswahl.includes(k.kurs));
  }
  // von der Gruppe gemeldete Termine („Termin melden“) gehören mit ins Abo
  let gemeldet = [];
  try { const store = createStore(); if (store) gemeldet = alsEvents(await store.termine.alle()); } catch {}
  let fristen = [];
  try { fristen = load('tucan.json').fristen || []; } catch {}
  const ics = buildCalendar({ termine, events: [...load('events.json').events, ...gemeldet], fristen }, { nur });
  return new Response(ics, {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': 'inline; filename="mawi.ics"',
      'cache-control': 'private, max-age=900',
    },
  });
}
