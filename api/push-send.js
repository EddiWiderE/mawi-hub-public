// Mitteilung an alle angemeldeten Geräte. Aufruf durch den Moodle-Sync mit PUSH_ADMIN_TOKEN.
import { sendePush } from '../lib/push.js';
import { createStore } from '../lib/store.js';
import { safeEqual } from '../lib/auth.js';

export async function POST(request) {
  const env = process.env;
  const auth = request.headers.get('authorization') || '';
  if (!env.PUSH_ADMIN_TOKEN || !safeEqual(auth, `Bearer ${env.PUSH_ADMIN_TOKEN}`)) return new Response('Nicht erlaubt', { status: 401 });
  const store = createStore();
  if (!store || !env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return new Response('Push nicht eingerichtet', { status: 503 });

  const { titel = 'Mawi Hub', text = '', url = '/', kurse = null } = await request.json().catch(() => ({}));
  return Response.json(await sendePush(store, env, { titel, text, url, kurse }));
}

export { empfaengt } from '../lib/push.js';
