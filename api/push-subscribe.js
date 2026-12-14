// Gerät für Push-Mitteilungen an- oder abmelden (nur eingeloggt, siehe middleware).
import { createStore, subId } from '../lib/store.js';
import { nutzerAus } from '../lib/session.js';

async function handle(request, remove) {
  const store = createStore();
  if (!store) return new Response('Push-Speicher nicht eingerichtet', { status: 503 });
  const sub = await request.json().catch(() => null);
  if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint)) return new Response('Ungültig', { status: 400 });
  const id = await subId(sub.endpoint);
  if (remove) await store.remove(id);
  else await store.add(id, { endpoint: sub.endpoint, keys: sub.keys, nutzer: (await nutzerAus(request))?.id || null });
  return Response.json({ ok: true });
}

export const POST = (request) => handle(request, false);
export const DELETE = (request) => handle(request, true);
