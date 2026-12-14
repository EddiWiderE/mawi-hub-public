// Raumfinder: Wegbeschreibungen innerhalb der Gebäude, je Raum (GET ?raum=, POST {raum,text}, DELETE ?raum=&id=)
import { createStore } from '../lib/store.js';
import { nutzerAus } from '../lib/session.js';
import { pruefeRaum, pruefeWeg, darfLoeschenWeg } from '../lib/wege.js';

export async function GET(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return Response.json({ eingerichtet: false, wege: [], raeume: [] });
  const raum = pruefeRaum(new URL(request.url).searchParams.get('raum'));
  if (!raum) return Response.json({ eingerichtet: true, raeume: await store.wege.raeume() });
  const wege = (await store.wege.get(raum)).map((w) => ({ ...w, darfLoeschen: darfLoeschenWeg(w, nutzer.name) }));
  return Response.json({ eingerichtet: true, raum, wege });
}

export async function POST(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return Response.json({ fehler: 'Speicher nicht eingerichtet' }, { status: 503 });
  const { raum, weg, fehler } = pruefeWeg(await request.json().catch(() => ({})), nutzer.name);
  if (fehler) return Response.json({ fehler }, { status: 400 });
  const liste = await store.wege.get(raum);
  if (liste.filter((w) => w.von === nutzer.name).length >= 5) return Response.json({ fehler: 'Du hast für diesen Raum schon 5 Beschreibungen – lösch erst eine alte.' }, { status: 429 });
  await store.wege.set(raum, [...liste, weg].slice(-30));
  return Response.json({ ok: true, weg: { ...weg, darfLoeschen: true } });
}

export async function DELETE(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const store = createStore();
  if (!store) return new Response('Speicher nicht eingerichtet', { status: 503 });
  const p = new URL(request.url).searchParams;
  const raum = pruefeRaum(p.get('raum'));
  const liste = raum ? await store.wege.get(raum) : [];
  const w = liste.find((x) => x.id === p.get('id'));
  if (!w) return new Response('Nicht gefunden', { status: 404 });
  if (!darfLoeschenWeg(w, nutzer.name)) return new Response('Nur wer die Beschreibung geschrieben hat, kann sie löschen', { status: 403 });
  await store.wege.set(raum, liste.filter((x) => x.id !== w.id));
  return Response.json({ ok: true });
}
