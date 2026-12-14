// Login-Key-Prüfung und signierte Session-Cookies (Web Crypto, läuft auf Edge und in Node).

const enc = new TextEncoder();

export const COOKIE = 'mawi_session';
export const MAX_AGE = 60 * 60 * 24 * 30; // 30 Tage

function b64url(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(str) {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

export function safeEqual(a, b) {
  a = String(a);
  b = String(b);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

// ACCESS_KEYS="eddi:abc123,nora:def456" oder ohne Namen "abc123,def456".
// Rotation: neuen Key hinzufügen, alten entfernen – Sessions des alten Keys werden ungültig.
// Namen, die in ACCESS_KEYS (bei Vercel nicht mehr einsehbar) anders stehen, als sie heißen sollen
const UMBENANNT = { elyas: 'Elias' };
export const anzeigeName = (label) => (label && UMBENANNT[String(label).trim().toLowerCase()]) || label;

export function parseKeys(raw = '') {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((entry) => {
      const i = entry.indexOf(':');
      return i > 0
        ? { label: anzeigeName(entry.slice(0, i).trim()), key: entry.slice(i + 1).trim() }
        : { label: '', key: entry };
    })
    .filter((k) => k.key);
}

export function findKey(input, keys) {
  let match = null;
  for (const k of keys) if (safeEqual(input, k.key) && !match) match = k;
  return match;
}

export async function keyId(key) {
  const hash = await crypto.subtle.digest('SHA-256', enc.encode(key));
  return b64url(hash).slice(0, 16);
}

async function hmac(secret, data) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
}

export async function createSession({ id, label }, secret, now = Date.now()) {
  const payload = b64url(enc.encode(JSON.stringify({ k: id, l: label, e: now + MAX_AGE * 1000 })));
  return `${payload}.${await hmac(secret, payload)}`;
}

export async function verifySession(token, secret, validIds, now = Date.now()) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!safeEqual(sig, await hmac(secret, payload))) return null;
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
  } catch {
    return null;
  }
  if (!data || data.e < now || !validIds.includes(data.k)) return null;
  return data;
}

export function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}
