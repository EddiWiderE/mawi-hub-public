import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createVerify } from 'node:crypto';
import { mkdtempSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { accessToken, runDriveSync, kursOrdner } from '../scripts/drive-sync.mjs';

test('Dienstkonto-Anmeldung: korrekt signiertes JWT', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const key = { client_email: 'sync@projekt.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
  let gesendet;
  const token = await accessToken(key, async (url, init) => {
    gesendet = { url, body: new URLSearchParams(init.body.toString()) };
    return new Response(JSON.stringify({ access_token: 'TOKEN' }));
  });
  assert.equal(token, 'TOKEN');
  assert.equal(gesendet.url, 'https://oauth2.googleapis.com/token');
  const [h, c, s] = gesendet.body.get('assertion').split('.');
  assert.ok(createVerify('RSA-SHA256').update(`${h}.${c}`).verify(publicKey, s, 'base64url'));
  const claims = JSON.parse(Buffer.from(c, 'base64url'));
  assert.equal(claims.scope, 'https://www.googleapis.com/auth/drive.readonly');
  await assert.rejects(accessToken(key, async () => new Response(JSON.stringify({ error: 'invalid_grant' }))), /invalid_grant/);
});

function fakeDrive(baum) {
  const downloads = [];
  return {
    downloads,
    meta: async (id) => ({ id, name: baum[id].name }),
    children: async (id) => baum[id].kinder,
    download: async (f) => { downloads.push(f.id); return Buffer.from('%PDF ' + f.id); },
  };
}

const baum = (geaendert = '1') => ({
  root: { name: 'Mathe III', kinder: [
    { id: 'sub', name: 'Altklausuren', mimeType: 'application/vnd.google-apps.folder' },
    { id: 'a', name: 'Skript.pdf', mimeType: 'application/pdf', size: '100', modifiedTime: geaendert },
    { id: 'doc', name: 'Notizen', mimeType: 'application/vnd.google-apps.document', modifiedTime: '1' },
    { id: 'form', name: 'Umfrage', mimeType: 'application/vnd.google-apps.form', modifiedTime: '1' },
    { id: 'big', name: 'Riesig.pdf', mimeType: 'application/pdf', size: String(200e6), modifiedTime: '1' },
  ] },
  sub: { name: 'Altklausuren', kinder: [{ id: 'k', name: 'Klausur 2024.pdf', mimeType: 'application/pdf', size: '50', modifiedTime: '1' }] },
});

test('Drive-Sync spiegelt Ordnerstruktur, exportiert Google Docs, überspringt Riesen', async () => {
  const root = mkdtempSync(join(tmpdir(), 'drive-'));
  const drive = fakeDrive(baum());
  const s = await runDriveSync({ drive, root, ordnerIds: ['root'], log: () => {} });
  const m = (p) => join(root, 'public/files/mawicloud', p);
  assert.ok(existsSync(m('Mathe III/Skript.pdf')));
  assert.ok(existsSync(m('Mathe III/Altklausuren/Klausur 2024.pdf')));
  assert.ok(existsSync(m('Mathe III/Notizen.pdf')));
  assert.ok(!existsSync(m('Mathe III/Umfrage')));
  assert.ok(!existsSync(m('Mathe III/Riesig.pdf')));
  assert.equal(s.neu.length, 3);
  assert.equal(s.fehler.length, 1);

  // zweiter Lauf: nichts neu; geänderte Datei wird aktualisiert
  const d2 = fakeDrive(baum('2'));
  const s2 = await runDriveSync({ drive: d2, root, ordnerIds: ['root'], log: () => {} });
  assert.deepEqual(d2.downloads, ['a']);
  assert.deepEqual(s2.aktualisiert, ['Mathe III/Skript.pdf']);
});

test('Drive-Sync löscht in Drive entfernte Dateien, eigene Uploads bleiben', async () => {
  const root = mkdtempSync(join(tmpdir(), 'drive-'));
  await runDriveSync({ drive: fakeDrive(baum()), root, ordnerIds: ['root'], log: () => {} });
  const eigen = join(root, 'public/files/mawicloud/Mathe III/von-hand.pdf');
  writeFileSync(eigen, 'x');
  const kleiner = baum(); kleiner.root.kinder = kleiner.root.kinder.filter((f) => f.id !== 'a');
  const s = await runDriveSync({ drive: fakeDrive(kleiner), root, ordnerIds: ['root'], log: () => {} });
  assert.deepEqual(s.geloescht, ['Mathe III/Skript.pdf']);
  assert.ok(existsSync(eigen));
});

test('Drive-Sync löscht nichts, wenn der Zugriff fehlschlägt', async () => {
  const root = mkdtempSync(join(tmpdir(), 'drive-'));
  await runDriveSync({ drive: fakeDrive(baum()), root, ordnerIds: ['root'], log: () => {} });
  const kaputt = { ...fakeDrive(baum()), meta: async () => { throw new Error('403'); } };
  const s = await runDriveSync({ drive: kaputt, root, ordnerIds: ['root'], log: () => {} });
  assert.equal(s.geloescht.length, 0);
  assert.ok(existsSync(join(root, 'public/files/mawicloud/Mathe III/Skript.pdf')));
});

test('Wurzelordner: nur Unterordner werden Kurse, lose Dateien nicht', async () => {
  const drive = { children: async () => [
    { id: 'k1', name: 'Mathematik III', mimeType: 'application/vnd.google-apps.folder' },
    { id: 'x', name: 'privat.pdf', mimeType: 'application/pdf' },
    { id: 'k2', name: 'Technische Mechanik', mimeType: 'application/vnd.google-apps.folder' },
  ] };
  assert.deepEqual(await kursOrdner(drive, 'uni'), ['k1', 'k2']);
});
