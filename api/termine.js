// „Termin melden“: Termine, die jemand aus der Gruppe einträgt (Events-Bereich, Kalender, Push an alle).
import { createStore } from '../lib/store.js';
import { nutzerAus } from '../lib/session.js';
import { pruefeTermin, darfLoeschen, alsEvents } from '../lib/termine.js';
import { sendePush } from '../lib/push.js';

const fmt = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'Europe/Berlin' });

export async function GET(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return Response.json({ eingerichtet: false, termine: [] });
  const termine = alsEvents(await store.termine.alle()).map((t) => ({ ...t, darfLoeschen: darfLoeschen(t, nutzer.name) }));
  return Response.json({ eingerichtet: true, termine });
}

export async function POST(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return Response.json({ fehler: 'Speicher nicht eingerichtet' }, { status: 503 });
  const vorhanden = await store.termine.alle();
  if (vorhanden.filter((t) => t.von === nutzer.name && t.erstellt > Date.now() - 864e5).length >= 20) return Response.json({ fehler: 'Zu viele Termine an einem Tag.' }, { status: 429 });
  const { termin, fehler } = pruefeTermin(await request.json().catch(() => ({})), nutzer.name);
  if (fehler) return Response.json({ fehler }, { status: 400 });
  await store.termine.setzen(termin);
  // alte Einträge (älter als 60 Tage) aufräumen
  for (const t of vorhanden) if (Date.parse(t.datum) < Date.now() - 60 * 864e5) await store.termine.loeschen(t.id);
  const env = process.env;
  if (env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) {
    await sendePush(store, env, {
      titel: `📅 ${termin.art === 'Event' ? 'Neuer Termin' : termin.art}: ${termin.titel}`,
      text: `${fmt(termin.datum)}${termin.start ? ', ' + termin.start : ''}${termin.ort ? ' · ' + termin.ort : ''} – gemeldet von ${termin.von}`,
      url: '/#events',
    }, { ausser: nutzer.id }).catch(() => {});
  }
  return Response.json({ ok: true, termin: { ...alsEvents([termin])[0], darfLoeschen: true } });
}

export async function DELETE(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return new Response('Speicher nicht eingerichtet', { status: 503 });
  const id = new URL(request.url).searchParams.get('id');
  const t = (await store.termine.alle()).find((x) => x.id === id);
  if (!t) return new Response('Nicht gefunden', { status: 404 });
  if (!darfLoeschen(t, nutzer.name)) return new Response('Nur wer den Termin gemeldet hat, kann ihn löschen', { status: 403 });
  await store.termine.loeschen(id);
  return Response.json({ ok: true });
}
