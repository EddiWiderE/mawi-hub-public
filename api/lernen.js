// Lernfortschritt (Karteikarten, Klausuraufgaben) je Konto.
import { createStore } from '../lib/store.js';
import { nutzerAus } from '../lib/session.js';
import { mischen, pruefeFortschritt } from '../lib/lernen.js';

export async function GET(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return Response.json({ nutzer: nutzer.name, gespeichert: false, fortschritt: null });
  return Response.json({ nutzer: nutzer.name, gespeichert: true, fortschritt: await store.lernen.get(nutzer.id) });
}

// Schickt das Gerät seinen Stand, wird er mit dem gespeicherten zusammengeführt und das Ergebnis zurückgegeben.
export async function PUT(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return new Response('Speicher nicht eingerichtet', { status: 503 });
  const text = await request.text();
  if (text.length > 600_000) return new Response('Zu groß', { status: 413 });
  let neu;
  try { neu = pruefeFortschritt(JSON.parse(text)); } catch { return new Response('Ungültig', { status: 400 }); }
  const daten = mischen((await store.lernen.get(nutzer.id)) || {}, neu);
  await store.lernen.set(nutzer.id, daten);
  return Response.json({ ok: true, fortschritt: daten });
}
