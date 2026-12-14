// Einstellungen je Konto: Farbakzent, Animation, sichtbare Kurse.
import { createStore, pruefeEinstellungen } from '../lib/store.js';
import { nutzerAus } from '../lib/session.js';

export async function GET(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return Response.json({ nutzer: nutzer.name, gespeichert: false, einstellungen: null });
  return Response.json({ nutzer: nutzer.name, gespeichert: true, einstellungen: await store.einstellungen.get(nutzer.id) });
}

export async function PUT(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return new Response('Speicher nicht eingerichtet', { status: 503 });
  const neu = pruefeEinstellungen(await request.json().catch(() => ({})));
  const alt = (await store.einstellungen.get(nutzer.id)) || {};
  const daten = { ...alt, ...neu };
  await store.einstellungen.set(nutzer.id, daten);
  return Response.json({ ok: true, einstellungen: daten });
}
