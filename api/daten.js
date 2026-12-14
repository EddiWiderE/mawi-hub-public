// Datenlisten je Zugang gefiltert: /api/daten?n=cloud|hausaufgaben|nachrichten|termine
// Die Dateien unter /data/ selbst sind gesperrt (lib/gate.js), damit niemand fremde Kurse sieht.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { nutzerAus } from '../lib/session.js';
import { filtereDaten } from '../lib/belegung.js';

export const GEFILTERT = ['cloud', 'hausaufgaben', 'nachrichten', 'termine'];

export async function GET(request) {
  const nutzer = await nutzerAus(request);
  if (!nutzer) return new Response('Nicht eingeloggt', { status: 401 });
  const n = new URL(request.url).searchParams.get('n');
  if (!GEFILTERT.includes(n)) return new Response('Unbekannte Liste', { status: 400 });
  let daten;
  try { daten = JSON.parse(readFileSync(join(process.cwd(), 'public', 'data', `${n}.json`), 'utf8')); } catch { return Response.json(null, { status: 404 }); }
  return Response.json(filtereDaten(n, daten, nutzer.name), { headers: { 'cache-control': 'private, no-cache' } });
}
