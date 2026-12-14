// Wer ist eingeloggt? Liest das Session-Cookie in Vercel-Funktionen (die Middleware hat es schon geprüft).
import { COOKIE, anzeigeName, keyId, parseKeys, readCookie, verifySession } from './auth.js';

export async function nutzerAus(request, env = process.env) {
  if (!env.SESSION_SECRET) return null;
  const keys = parseKeys(env.ACCESS_KEYS);
  const ids = await Promise.all(keys.map((k) => keyId(k.key)));
  const s = await verifySession(readCookie(request, COOKIE), env.SESSION_SECRET, ids);
  // Name aus ACCESS_KEYS als stabile Kennung – bleibt beim Rotieren des Keys gleich
  const name = anzeigeName(s?.l);
  return s ? { id: name || s.k, name: name || null } : null;
}
