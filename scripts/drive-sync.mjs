// Spiegelt Google-Drive-Ordner in die MaWi Cloud (public/files/mawicloud/<Ordnername>/...).
//   node scripts/drive-sync.mjs
// Braucht GDRIVE_SA_KEY (JSON-Schlüssel eines Google-Dienstkontos), dem die Ordner freigegeben sind.
// Läuft automatisch mit dem Moodle-Sync (.github/workflows/moodle-sync.yml).
import { createSign } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { ausblender } from '../lib/ausblenden.js';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { safeName } from '../lib/moodle.js';

const API = 'https://www.googleapis.com/drive/v3';
const FOLDER = 'application/vnd.google-apps.folder';
// Google-Dokumente gibt es nur als Export
const EXPORT = {
  'application/vnd.google-apps.document': ['application/pdf', '.pdf'],
  'application/vnd.google-apps.presentation': ['application/pdf', '.pdf'],
  'application/vnd.google-apps.spreadsheet': ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.xlsx'],
};

const b64url = (s) => Buffer.from(s).toString('base64url');

export async function accessToken(key, fetchFn = fetch, now = Date.now()) {
  const iat = Math.floor(now / 1000);
  const claims = { iss: key.client_email, scope: 'https://www.googleapis.com/auth/drive.readonly', aud: key.token_uri || 'https://oauth2.googleapis.com/token', iat, exp: iat + 3600 };
  const unsigned = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(JSON.stringify(claims))}`;
  const sig = createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url');
  const res = await fetchFn(claims.aud, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error(`Google-Anmeldung fehlgeschlagen: ${data.error_description || data.error || res.status}`);
  return data.access_token;
}

export function createDrive(token, fetchFn = fetch) {
  const get = async (url) => {
    const res = await fetchFn(url, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(120_000) });
    if (!res.ok) throw new Error(`Drive ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return res;
  };
  return {
    async meta(id) {
      return (await get(`${API}/files/${id}?fields=id,name,mimeType&supportsAllDrives=true`)).json();
    },
    async children(id) {
      const out = [];
      let pageToken = '';
      do {
        const q = encodeURIComponent(`'${id}' in parents and trashed = false`);
        const data = await (await get(`${API}/files?q=${q}&fields=nextPageToken,files(id,name,mimeType,size,modifiedTime)&pageSize=1000&supportsAllDrives=true&includeItemsFromAllDrives=true${pageToken ? `&pageToken=${pageToken}` : ''}`)).json();
        out.push(...data.files);
        pageToken = data.nextPageToken || '';
      } while (pageToken);
      return out;
    },
    async download(file) {
      const exp = EXPORT[file.mimeType];
      const url = exp ? `${API}/files/${file.id}/export?mimeType=${encodeURIComponent(exp[0])}` : `${API}/files/${file.id}?alt=media&supportsAllDrives=true`;
      return Buffer.from(await (await get(url)).arrayBuffer());
    },
  };
}

function walkLocal(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walkLocal(join(dir, e.name)) : e.name.startsWith('.') || e.name === 'README.md' ? [] : [join(dir, e.name)]);
}

// Alle Kursordner direkt im Wurzelordner (z. B. "Uni") – nur diese werden gespiegelt.
export async function kursOrdner(drive, wurzel) {
  return (await drive.children(wurzel)).filter((f) => f.mimeType === FOLDER).map((f) => f.id);
}

export async function runDriveSync({ drive, root, ordnerIds, maxBytes = 95e6, parallel = 8, log = console.log, ausgeblendet = () => false }) {
  const ziel = join(root, 'public', 'files', 'mawicloud');
  const statePath = join(root, 'sync', 'drive-state.json');
  const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : { dateien: {} };
  const gesehen = new Set();
  const summary = { neu: [], aktualisiert: [], geloescht: [], fehler: [] };

  // 1. Ordnerbaum durchgehen und zu ladende Dateien sammeln
  const aufgaben = [];
  async function ordner(id, pfad) {
    for (const f of await drive.children(id)) {
      if (f.mimeType === FOLDER) {
        await ordner(f.id, [...pfad, safeName(f.name)]);
        continue;
      }
      if (f.mimeType.startsWith('application/vnd.google-apps.') && !EXPORT[f.mimeType]) continue; // Formulare, Verknüpfungen …
      let name = safeName(f.name);
      if (EXPORT[f.mimeType] && !name.toLowerCase().endsWith(EXPORT[f.mimeType][1])) name += EXPORT[f.mimeType][1];
      const datei = join(ziel, ...pfad, name);
      const rel = relative(ziel, datei).split(sep).join('/');
      if (ausgeblendet(`mawicloud/${rel}`)) continue; // wird unten lokal entfernt
      gesehen.add(rel);
      if (state.dateien[rel] === f.modifiedTime && existsSync(datei)) continue;
      if (Number(f.size || 0) > maxBytes) {
        summary.fehler.push(`${rel}: zu groß (${Math.round(f.size / 1e6)} MB)`);
        continue;
      }
      aufgaben.push({ f, datei, rel });
    }
  }

  // 2. Dateien parallel laden
  async function laden({ f, datei, rel }) {
    try {
      const inhalt = await drive.download(f);
      mkdirSync(dirname(datei), { recursive: true });
      writeFileSync(datei, inhalt);
      (state.dateien[rel] ? summary.aktualisiert : summary.neu).push(rel);
      state.dateien[rel] = f.modifiedTime;
    } catch (e) {
      summary.fehler.push(`${rel}: ${e.message}`);
    }
  }

  for (const id of ordnerIds) {
    try {
      const m = await drive.meta(id);
      log(`Drive-Ordner: ${m.name}`);
      await ordner(id, [safeName(m.name)]);
    } catch (e) {
      summary.fehler.push(`Ordner ${id}: ${e.message}`);
      return summary; // bei Zugriffsfehlern nichts löschen
    }
  }

  log(`${aufgaben.length} Dateien zu laden …`);
  let fertig = 0;
  const warteschlange = [...aufgaben];
  await Promise.all(Array.from({ length: Math.min(parallel, warteschlange.length) }, async () => {
    while (warteschlange.length) {
      await laden(warteschlange.shift());
      if (++fertig % 25 === 0) log(`  ${fertig}/${aufgaben.length}`);
    }
  }));

  // In Drive gelöschte Dateien auch hier entfernen (nur solche, die der Sync selbst angelegt hat)
  for (const datei of walkLocal(ziel)) {
    const rel = relative(ziel, datei).split(sep).join('/');
    if ((state.dateien[rel] && !gesehen.has(rel)) || ausgeblendet(`mawicloud/${rel}`)) {
      rmSync(datei);
      delete state.dateien[rel];
      summary.geloescht.push(rel);
    }
  }

  mkdirSync(dirname(statePath), { recursive: true });
  writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n');
  return summary;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const config = JSON.parse(readFileSync(join(root, 'sync.config.json'), 'utf8'));
  if (!process.env.GDRIVE_SA_KEY || !(config.drive?.wurzel || config.drive?.ordner?.length)) {
    console.log('Drive-Sync übersprungen (GDRIVE_SA_KEY oder drive.wurzel in sync.config.json fehlt).');
    process.exit(0);
  }
  const key = JSON.parse(process.env.GDRIVE_SA_KEY);
  const drive = createDrive(await accessToken(key));
  const ordnerIds = config.drive.wurzel ? await kursOrdner(drive, config.drive.wurzel) : config.drive.ordner;
  const s = await runDriveSync({ drive, root, ordnerIds, ausgeblendet: ausblender(config.ausblenden) });
  console.log(`\nDrive-Sync: ${s.neu.length} neu, ${s.aktualisiert.length} aktualisiert, ${s.geloescht.length} gelöscht`);
  if (s.fehler.length) console.error('Fehler:\n' + s.fehler.join('\n'));
  if (process.env.DRIVE_SUMMARY_FILE) writeFileSync(process.env.DRIVE_SUMMARY_FILE, JSON.stringify(s));
}
