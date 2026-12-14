// Zugangskontrolle für die ganze Seite. Wird von middleware.js aufgerufen.
import { kurseFuer, gp2GruppeFuer, verborgenFuer, darfKurs, kursVonOrdner, SIM_KURS } from './belegung.js';
import { COOKIE, MAX_AGE, anzeigeName, createSession, findKey, keyId, parseKeys, readCookie, safeEqual, verifySession } from './auth.js';

// Ohne Login erreichbar: Login-Seite und reine Design-Dateien (keine Inhalte).
const PUBLIC = [/^\/login(\.html)?$/, /^\/css\//, /^\/fonts\//, /^\/img\//, /^\/js\/(login|lattice)\.js$/, /^\/js\/vendor\//, /^\/favicon\./, /^\/robots\.txt$/, /^\/manifest\.webmanifest$/, /^\/sw\.js$/];

// Signalisiert Vercel: Anfrage normal weiter ausliefern.
export const next = () => new Response(null, { headers: { 'x-middleware-next': '1' } });

const redirect = (location, headers = {}) => new Response(null, { status: 303, headers: { location, ...headers } });

function cookie(value, maxAge) {
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function safeNext(target) {
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//') ? target : '/';
}

export async function handle(request, env, now = Date.now()) {
  const url = new URL(request.url);
  const path = url.pathname;
  const keys = parseKeys(env.ACCESS_KEYS);
  const secret = env.SESSION_SECRET;

  if (PUBLIC.some((r) => r.test(path))) return next();

  if (!secret || keys.length === 0) {
    return new Response('Nicht konfiguriert: ACCESS_KEYS und SESSION_SECRET in Vercel setzen.', { status: 500 });
  }

  if (path === '/api/login' && request.method === 'POST') {
    const form = await request.formData();
    const target = safeNext(form.get('next'));
    const match = findKey(String(form.get('key') || '').trim(), keys);
    if (!match) return redirect(`/login?fehler=1&next=${encodeURIComponent(target)}`);
    const token = await createSession({ id: await keyId(match.key), label: match.label }, secret, now);
    return redirect(target, { 'set-cookie': cookie(token, MAX_AGE) });
  }

  if (path === '/api/logout') return redirect('/login', { 'set-cookie': cookie('', 0) });

  // Kalender-Abo: Kalender-Apps können kein Cookie senden, daher eigener Token in der URL.
  if (path === '/api/calendar' && env.CALENDAR_TOKEN && safeEqual(url.searchParams.get('token') || '', env.CALENDAR_TOKEN)) {
    return next();
  }

  // Wird vom Moodle-Sync mit eigenem Token aufgerufen (Prüfung in api/push-send.js)
  if (path === '/api/push-send' && request.method === 'POST') return next();

  const ids = await Promise.all(keys.map((k) => keyId(k.key)));
  const session = await verifySession(readCookie(request, COOKIE), secret, ids, now);

  if (session) {
    if (path === '/api/me') {
      return Response.json({ name: anzeigeName(session.l) || null, kalenderToken: env.CALENDAR_TOKEN || null, vapidPublicKey: env.VAPID_PUBLIC_KEY || null, kurse: kurseFuer(session.l), gp2Gruppe: gp2GruppeFuer(session.l), verborgen: verborgenFuer(session.l) });
    }
    // Dateien fremder Kurse: kein Zugriff, auch nicht über direkten Link
    const ordner = path.match(/^\/files\/(?:cloud|mawicloud|hausaufgaben)\/([^/]+)\//);
    if (ordner) {
      let name = ordner[1];
      try { name = decodeURIComponent(name); } catch {}
      if (!darfKurs(session.l, kursVonOrdner(name))) return new Response('Kein Zugriff auf diesen Kurs', { status: 403 });
    }
    // Simulationen nur für den eigenen Kurs (z. B. MaWi V)
    const sim = path.match(/^\/sims\/([a-z0-9-]+)\.html$/);
    if (sim && !darfKurs(session.l, SIM_KURS[sim[1]])) return new Response('Kein Zugriff auf diesen Kurs', { status: 403 });
    // Listen mit Kursinhalten nur gefiltert über /api/daten
    if (/^\/data\/(cloud|hausaufgaben|nachrichten|termine)\.json$/.test(path)) return new Response('Bitte über /api/daten abrufen', { status: 403 });
    return next();
  }

  if (path.startsWith('/api/') || path.startsWith('/data/') || path.startsWith('/files/')) {
    return new Response('Nicht eingeloggt', { status: 401 });
  }
  return redirect(`/login?next=${encodeURIComponent(path + url.search)}`);
}
