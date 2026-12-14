// Speicher für Push-Abos in Upstash Redis (über Vercel Marketplace verbunden).
// Gespeichert werden der technische Push-Endpunkt je Gerät und die Darstellungs-Einstellungen je Konto.

const KEY = 'mawi:push';

export function createStore(env = process.env, fetchFn = globalThis.fetch) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  async function cmd(...args) {
    const res = await fetchFn(url, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(args) });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data.result;
  }

  return {
    cmd,
    einstellungen: {
      async get(nutzer) {
        const roh = await cmd('GET', `mawi:einst:${nutzer}`);
        return roh ? JSON.parse(roh) : null;
      },
      set: (nutzer, daten) => cmd('SET', `mawi:einst:${nutzer}`, JSON.stringify(daten)),
    },
    lernen: {
      async get(nutzer) {
        const roh = await cmd('GET', `mawi:lernen:${nutzer}`);
        return roh ? JSON.parse(roh) : null;
      },
      set: (nutzer, daten) => cmd('SET', `mawi:lernen:${nutzer}`, JSON.stringify(daten)),
    },
    // von Nutzern gemeldete Termine (Hash id → JSON)
    termine: {
      async alle() {
        const flat = (await cmd('HGETALL', 'mawi:termine')) || [];
        const out = [];
        for (let i = 0; i < flat.length; i += 2) { try { out.push(JSON.parse(flat[i + 1])); } catch {} }
        return out;
      },
      setzen: (t) => cmd('HSET', 'mawi:termine', t.id, JSON.stringify(t)),
      loeschen: (id) => cmd('HDEL', 'mawi:termine', id),
    },
    // Wegbeschreibungen der Gruppe je Raum (Hash „L2|01 128“ → JSON-Liste)
    wege: {
      async get(raum) {
        const roh = await cmd('HGET', 'mawi:wege', raum);
        try { return roh ? JSON.parse(roh) : []; } catch { return []; }
      },
      set: (raum, liste) => (liste.length ? cmd('HSET', 'mawi:wege', raum, JSON.stringify(liste)) : cmd('HDEL', 'mawi:wege', raum)),
      async raeume() { return (await cmd('HKEYS', 'mawi:wege')) || []; },
    },
    add: (id, sub) => cmd('HSET', KEY, id, JSON.stringify(sub)),
    remove: (id) => cmd('HDEL', KEY, id),
    async all() {
      const flat = (await cmd('HGETALL', KEY)) || [];
      const out = [];
      for (let i = 0; i < flat.length; i += 2) out.push([flat[i], JSON.parse(flat[i + 1])]);
      return out;
    },
  };
}

export async function subId(endpoint) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
  return Buffer.from(hash).toString('hex').slice(0, 32);
}

// Nur Einstellungen mit bekannten Feldern und sinnvollen Werten übernehmen
export function pruefeEinstellungen(e = {}) {
  const out = {};
  if (typeof e.akzent === 'string' && /^[a-z]{2,20}$/.test(e.akzent)) out.akzent = e.akzent;
  if (typeof e.animation === 'boolean') out.animation = e.animation;
  if (e.kurse === null) out.kurse = null;
  else if (Array.isArray(e.kurse)) out.kurse = e.kurse.filter((k) => typeof k === 'string' && /^[A-Za-z0-9]{1,8}$/.test(k)).slice(0, 60);
  if (e.klausurplan && typeof e.klausurplan === 'object') { const k = pruefeKlausurplan(e.klausurplan); if (k) out.klausurplan = k; }
  if (e.baum && typeof e.baum === 'object') out.baum = pruefeBaum(e.baum);
  if (typeof e.schnee === 'boolean') out.schnee = e.schnee;
  if (['kurz', 'viel'].includes(e.schneeMenge)) out.schneeMenge = e.schneeMenge;
  return out;
}

// Weihnachtsbaum (public/js/baum.js): Schmuckstücke mit Typ, Farbe und Position am Baum
const BAUM_TYPEN = ['kugel', 'tropfen', 'schleife', 'stroh', 'orange', 'zimt', 'zapfen', 'herz', 'fisch'];
export function pruefeBaum(b = {}) {
  const out = {
    t: Number.isFinite(b.t) ? b.t : Date.now(),
    spitze: ['stern', 'spitze', 'stroh'].includes(b.spitze) ? b.spitze : 'stern',
    lichter: ['warm', 'bunt', 'aus'].includes(b.lichter) ? b.lichter : 'warm',
    deko: [],
  };
  for (const d of (Array.isArray(b.deko) ? b.deko : []).slice(0, 120)) {
    if (!d || !BAUM_TYPEN.includes(d.t) || !Array.isArray(d.p) || d.p.length !== 3 || !d.p.every((n) => Number.isFinite(n) && Math.abs(n) < 10)) continue;
    const e = { t: d.t, p: d.p.map((n) => Math.round(n * 1000) / 1000) };
    if (typeof d.c === 'string' && /^#[0-9a-f]{6}$/i.test(d.c)) e.c = d.c;
    out.deko.push(e);
  }
  return out;
}

// Klausurplaner (public/js/planer.js): nur bekannte Felder, Längen begrenzt
const ISO = (d) => (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null);
const TEXT = (t, n) => (typeof t === 'string' ? t.replace(/[\u0000-\u001f]/g, '').slice(0, n) : '');
const ZAHL = (z) => (Number.isFinite(Number(z)) ? Math.min(60, Math.max(1, Math.round(Number(z)))) : 7);
export function pruefeKlausurplan(p = {}) {
  const out = {
    t: Number.isFinite(p.t) ? p.t : Date.now(),
    modus: ['lernzeit', 'zusammen', 'frueh'].includes(p.modus) ? p.modus : 'lernzeit',
    start: ISO(p.start) || '2027-01-25',
    pruef: {}, eigene: [], sperren: [],
  };
  for (const [key, v] of Object.entries(p.pruef || {}).slice(0, 40)) {
    if (!/^[\w.-]{1,40}$/.test(key) || !v || typeof v !== 'object') continue;
    const e = {};
    if (typeof v.wahl === 'string' && /^[\w.-]{1,40}$/.test(v.wahl)) e.wahl = v.wahl;
    if (v.lerntage != null) e.lerntage = ZAHL(v.lerntage);
    if (typeof v.gruppe === 'string') e.gruppe = TEXT(v.gruppe, 30);
    out.pruef[key] = e;
  }
  for (const e of (Array.isArray(p.eigene) ? p.eigene : []).slice(0, 20)) {
    if (!e || !/^eigen-\d{1,16}$/.test(e.id) || !ISO(e.d1)) continue;
    out.eigene.push({ id: e.id, titel: TEXT(e.titel, 80) || 'Eigene Klausur', d1: ISO(e.d1), d2: ISO(e.d2), lerntage: ZAHL(e.lerntage), gruppe: TEXT(e.gruppe, 30) || 'Sonstiges' });
  }
  for (const s of (Array.isArray(p.sperren) ? p.sperren : []).slice(0, 30)) {
    if (!s || !ISO(s.von) || !ISO(s.bis)) continue;
    out.sperren.push({ von: s.von, bis: s.bis, grund: TEXT(s.grund, 40) || 'gesperrt' });
  }
  return out;
}
