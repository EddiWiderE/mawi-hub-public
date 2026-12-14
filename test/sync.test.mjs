import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runSync, nachrichtText } from '../scripts/moodle-sync.mjs';
import { createMoodle, flatten, htmlToText, normalizeToken } from '../lib/moodle.js';
import { createStore } from '../lib/store.js';
import { handle } from '../lib/gate.js';

const F = (name, ts = 100, size = 10) => ({ type: 'file', filename: name, filesize: size, timemodified: ts, fileurl: `https://moodle.test/webservice/pluginfile.php/1/${name}?forcedownload=1` });

function fakeMoodle(overrides = {}) {
  const downloads = [];
  const data = {
    contents: [
      { name: 'Woche 1', modules: [
        { modname: 'resource', name: 'Skript', contents: [F('Skript.pdf')] },
        { modname: 'folder', name: 'Altklausuren', contents: [{ ...F('WS24.pdf'), filepath: '/2024/' }] },
        { modname: 'resource', name: 'Versteckt', uservisible: false, contents: [F('geheim.pdf')] },
        { modname: 'url', name: 'Link', contents: [{ type: 'url', fileurl: 'https://x' }] },
        { modname: 'resource', name: 'Video', contents: [F('video.mp4')] },
      ] },
    ],
    assignments: { courses: [{ id: 111, assignments: [{ id: 5, cmid: 55, name: 'Blatt 1', duedate: 1793000000, intro: '<p>Bitte <b>alles</b> abgeben</p>', introattachments: [F('Blatt1.pdf')] }] }] },
    forums: [{ id: 9, course: 111, type: 'news' }, { id: 10, course: 111, type: 'general' }],
    discussions: { discussions: [{ id: 70, discussion: 7, subject: 'Raumänderung', message: '<p>Ab sofort in S1|01.</p>', created: 1791000000, attachments: [] }] },
    ...overrides,
  };
  return {
    downloads,
    contents: async () => data.contents,
    assignments: async () => data.assignments,
    forums: async () => data.forums,
    discussions: async () => data.discussions,
    download: async (u) => { downloads.push(u); return Buffer.from('%PDF'); },
  };
}

function tempRoot() {
  const root = mkdtempSync(join(tmpdir(), 'mawi-sync-'));
  mkdirSync(join(root, 'public', 'data'), { recursive: true });
  writeFileSync(join(root, 'public', 'data', 'hausaufgaben.json'), JSON.stringify({ aufgaben: [{ id: 'manuell-1', kurs: 'Ma', titel: 'Manuell' }] }));
  writeFileSync(join(root, 'public', 'data', 'kurse.json'), JSON.stringify({ kurse: [] }));
  return root;
}

const config = { moodleUrl: 'https://moodle.test', maxDateiMB: 50, dateitypen: ['pdf'], kurse: [{ moodleId: 111, name: 'Physik I', kuerzel: 'Ph' }] };
const read = (root, f) => JSON.parse(readFileSync(join(root, 'public', 'data', f), 'utf8'));

test('Sync lädt sichtbare PDFs, Aufgaben und Ankündigungen', async () => {
  const root = tempRoot();
  const moodle = fakeMoodle();
  const s = await runSync({ moodle, root, config, log: () => {} });

  assert.ok(existsSync(join(root, 'public/files/cloud/Physik I/Woche 1/Skript.pdf')));
  assert.ok(existsSync(join(root, 'public/files/cloud/Physik I/Woche 1/Altklausuren/2024/WS24.pdf')));
  assert.ok(!existsSync(join(root, 'public/files/cloud/Physik I/Woche 1/geheim.pdf')), 'versteckte Dateien nicht laden');
  assert.ok(!existsSync(join(root, 'public/files/cloud/Physik I/Woche 1/video.mp4')), 'nur erlaubte Dateitypen');
  assert.ok(existsSync(join(root, 'public/files/hausaufgaben/Physik I/Blatt1.pdf')));

  const ha = read(root, 'hausaufgaben.json');
  assert.equal(ha.aufgaben.length, 2, 'manuelle Einträge bleiben erhalten');
  const blatt = ha.aufgaben.find((a) => a.id === 'moodle-5');
  assert.equal(blatt.hinweis, 'Bitte alles abgeben');
  assert.equal(blatt.dateien[0].pfad, '/files/hausaufgaben/Physik%20I/Blatt1.pdf');
  assert.equal(blatt.link, 'https://moodle.test/mod/assign/view.php?id=55');

  const n = read(root, 'nachrichten.json').nachrichten;
  assert.equal(n.length, 1);
  assert.equal(n[0].text, 'Ab sofort in S1|01.');
  assert.equal(n[0].link, 'https://moodle.test/mod/forum/discuss.php?d=7');

  assert.equal(read(root, 'kurse.json').kurse[0].ordner, 'Physik I');
  assert.equal(s.neueDateien.length, 4); // 3 Dateien + Link-Aktivität
  assert.equal(s.neueAufgaben.length, 1);
  assert.equal(s.neueNachrichten.length, 1);
});

test('zweiter Lauf lädt nichts doppelt, geänderte Dateien werden aktualisiert', async () => {
  const root = tempRoot();
  await runSync({ moodle: fakeMoodle(), root, config, log: () => {} });
  const zweiter = fakeMoodle();
  const s = await runSync({ moodle: zweiter, root, config, log: () => {} });
  assert.equal(zweiter.downloads.length, 0);
  assert.equal(s.neueDateien.length + s.neueAufgaben.length + s.neueNachrichten.length, 0);
  assert.equal(nachrichtText(s), null);

  const geaendert = fakeMoodle({ contents: [{ name: 'Woche 1', modules: [{ modname: 'resource', name: 'Skript', contents: [F('Skript.pdf', 200)] }] }] });
  const s3 = await runSync({ moodle: geaendert, root, config, log: () => {} });
  assert.deepEqual(s3.neueDateien, [{ kurs: 'Ph', name: 'Skript.pdf', aktualisiert: true }]);
});

test('Fehler in einem Kurs stoppt den Rest nicht', async () => {
  const root = tempRoot();
  const moodle = fakeMoodle();
  moodle.contents = async () => { throw new Error('accessexception'); };
  const s = await runSync({ moodle, root, config, log: () => {} });
  assert.equal(s.fehler.length, 1);
  assert.equal(s.neueNachrichten.length, 1);
});

test('zu große Dateien werden übersprungen', async () => {
  const root = tempRoot();
  const moodle = fakeMoodle({ contents: [{ name: 'W', modules: [{ modname: 'resource', name: 'x', contents: [F('riesig.pdf', 1, 80e6)] }] }] });
  await runSync({ moodle, root, config, log: () => {} });
  assert.equal(moodle.downloads.filter((u) => u.includes('riesig')).length, 0);
});

test('Mitteilungstext fasst Neuigkeiten zusammen', () => {
  const m = nachrichtText({ neueDateien: [{ kurs: 'Ph', name: 'a.pdf' }, { kurs: 'Ma', name: 'b.pdf' }], neueAufgaben: [], neueNachrichten: [{ kurs: 'Ph', titel: 'Raum' }] });
  assert.equal(m.titel, 'Neue Ankündigung');
  assert.match(m.text, /📣 Ph: Raum/);
  assert.match(m.text, /2 neue Dateien \(Ph, Ma\)/);
  assert.equal(m.url, '/#nachrichten');
});

test('Moodle-Client: Parameter, Token in Datei-URL, Fehler', async () => {
  assert.equal(flatten({ courseids: [1, 2] }).toString(), 'courseids%5B0%5D=1&courseids%5B1%5D=2');
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, body: init?.body?.toString() });
    if (String(url).includes('server.php')) return new Response(JSON.stringify({ exception: 'x', errorcode: 'invalidtoken', message: 'Ungültiger Token' }));
    return new Response('PDF');
  };
  const m = createMoodle({ url: 'https://moodle.test/', token: 'TOK', fetch });
  await assert.rejects(m.siteInfo(), /invalidtoken/);
  assert.match(calls[0].body, /wstoken=TOK/);
  await m.download('https://moodle.test/pluginfile.php/5/a.pdf?forcedownload=1');
  assert.equal(calls[1].url, 'https://moodle.test/webservice/pluginfile.php/5/a.pdf?forcedownload=1&token=TOK');
  assert.equal(htmlToText('<ul><li>A</li><li>B &amp; C</li></ul>'), '• A\n• B & C');
});

test('Push-Speicher spricht Upstash-REST an', async () => {
  const sent = [];
  const fetch = async (url, init) => {
    sent.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ result: sent.length === 2 ? ['id1', '{"endpoint":"https://p"}'] : 1 }));
  };
  const store = createStore({ KV_REST_API_URL: 'https://redis', KV_REST_API_TOKEN: 't' }, fetch);
  await store.add('id1', { endpoint: 'https://p' });
  assert.deepEqual(await store.all(), [['id1', { endpoint: 'https://p' }]]);
  assert.deepEqual(sent[0], ['HSET', 'mawi:push', 'id1', '{"endpoint":"https://p"}']);
  assert.equal(createStore({}), null);
});

test('Push-Senden ist ohne Cookie erreichbar, Abonnieren nicht', async () => {
  const env = { ACCESS_KEYS: 'a:b', SESSION_SECRET: 's' };
  const post = (p) => new Request('https://x' + p, { method: 'POST', body: '{}' });
  assert.equal((await handle(post('/api/push-send'), env)).headers.get('x-middleware-next'), '1');
  assert.equal((await handle(post('/api/push-subscribe'), env)).status, 401);
  assert.equal((await handle(new Request('https://x/sw.js'), env)).headers.get('x-middleware-next'), '1');
});

test('push-send lehnt falschen Token ab', async () => {
  process.env.PUSH_ADMIN_TOKEN = 'geheim';
  const { POST } = await import('../api/push-send.js');
  const res = await POST(new Request('https://x/api/push-send', { method: 'POST', headers: { authorization: 'Bearer falsch' } }));
  assert.equal(res.status, 401);
});

test('Token wird in jeder kopierten Form erkannt', () => {
  const tok = '0123456789abcdef0123456789abcdef';
  const b64 = Buffer.from(`sitehash123:::${tok}:::privat`).toString('base64');
  assert.equal(normalizeToken(tok), tok);
  assert.equal(normalizeToken(` ${tok}\n`), tok);
  assert.equal(normalizeToken(b64), tok);
  assert.equal(normalizeToken(`moodlemobile://token=${b64}`), tok);
  assert.equal(normalizeToken(`token=${b64}`), tok);
  assert.equal(normalizeToken(`sitehash123:::${tok}`), tok);
});

test('Unterordner-Kurs und Videos als Links', async () => {
  const root = tempRoot();
  const moodle = fakeMoodle({
    contents: [{ name: 'Kapitel 1', modules: [
      { modname: 'resource', name: 'Folien', contents: [F('Folien.pdf')] },
      { modname: 'label', name: 'x', description: '<iframe src="https://www.youtube.com/embed/abcdefghijk?rel=0"></iframe>' },
      { modname: 'url', name: 'Vorlesung 1', contents: [{ type: 'url', fileurl: 'https://youtu.be/ZYXWVUTSRQP' }] },
      { modname: 'resource', name: 'Aufzeichnung', url: 'https://moodle.test/mod/resource/view.php?id=9', contents: [F('aufzeichnung.mp4', 1, 900e6)] },
    ] }],
  });
  const cfg = { ...config, kurse: [{ moodleId: 222, name: 'Statistik I', kuerzel: 'M3', ordner: 'Mathematik III', unterordner: 'Statistik' }] };
  const titelHolen = async () => 'Einführung Statistik';
  await runSync({ moodle, root, config: cfg, log: () => {}, titelHolen });
  const basis = join(root, 'public/files/cloud/Mathematik III/Statistik/Kapitel 1');
  assert.ok(existsSync(join(basis, 'Folien.pdf')));
  const label = JSON.parse(readFileSync(join(basis, 'Einführung Statistik.link'), 'utf8'));
  assert.deepEqual(label, { titel: 'Einführung Statistik', url: 'https://www.youtube.com/watch?v=abcdefghijk', typ: 'youtube', youtube: 'abcdefghijk' });
  assert.equal(JSON.parse(readFileSync(join(basis, 'Vorlesung 1.link'), 'utf8')).youtube, 'ZYXWVUTSRQP');
  const video = JSON.parse(readFileSync(join(basis, 'aufzeichnung.mp4.link'), 'utf8'));
  assert.equal(video.typ, 'video');
  assert.ok(!moodle.downloads.some((u) => u.includes('.mp4')), 'Videos nicht herunterladen');
  assert.ok(!read(root, 'kurse.json').kurse.length || read(root, 'kurse.json').kurse.every((k) => k.ordner === 'Mathematik III'));
});

test('YouTube-Playlist wird in Einzelvideos aufgeteilt', async () => {
  const { playlistAusHtml, playlistId } = await import('../scripts/moodle-sync.mjs');
  const html = 'x"playlistVideoRenderer":{"videoId":"aaaaaaaaaaa","thumbnail":{},"title":{"runs":[{"text":"I.1 Grundbegriffe \\u0026 Daten"}]}}' +
    '"playlistVideoRenderer":{"videoId":"bbbbbbbbbbb","title":{"simpleText":"I.2 Lagemaße"}}';
  assert.deepEqual(playlistAusHtml(html), [{ id: 'aaaaaaaaaaa', titel: 'I.1 Grundbegriffe & Daten' }, { id: 'bbbbbbbbbbb', titel: 'I.2 Lagemaße' }]);
  assert.equal(playlistId('https://www.youtube.com/playlist?list=PLH4JKk4rmjvk'), 'PLH4JKk4rmjvk');

  const root = tempRoot();
  const moodle = fakeMoodle({ contents: [{ name: 'Material', modules: [{ modname: 'url', name: 'Vorlesungsvideos', contents: [{ type: 'url', fileurl: 'https://www.youtube.com/playlist?list=PLH4JKk4rmjvk' }] }] }] });
  await runSync({ moodle, root, config, log: () => {}, playlistHolen: async () => playlistAusHtml(html) });
  const basis = join(root, 'public/files/cloud/Physik I/Material');
  assert.equal(JSON.parse(readFileSync(join(basis, 'Vorlesungsvideos.link'), 'utf8')).typ, 'playlist');
  assert.equal(JSON.parse(readFileSync(join(basis, 'Vorlesungsvideos/1 · I.1 Grundbegriffe & Daten.link'), 'utf8')).youtube, 'aaaaaaaaaaa');
  assert.ok(existsSync(join(basis, 'Vorlesungsvideos/2 · I.2 Lagemaße.link')));
});

test('Playlist im neuen lockup-Format', async () => {
  const { playlistAusHtml } = await import('../scripts/moodle-sync.mjs');
  const html = '"lockupViewModel":{"contentImage":{},"metadata":{"lockupMetadataViewModel":{"title":{"content":"I.1 Einführung"}}},"contentId":"ccccccccccc","contentType":"LOCKUP_CONTENT_TYPE_VIDEO"}' +
    '"lockupViewModel":{"contentId":"PLxxxxxxxxxxxxxxxx","contentType":"LOCKUP_CONTENT_TYPE_PLAYLIST","title":{"content":"Andere"}}';
  assert.deepEqual(playlistAusHtml(html), [{ id: 'ccccccccccc', titel: 'I.1 Einführung' }]);
});

test('Aufzeichnungen als Link, Dateien aus Texten, alle Typen außer gefährlichen', async () => {
  const root = tempRoot();
  const P = 'https://moodle.test/pluginfile.php/9';
  const seite = `<p>Folien: <a href="${P}/mod_page/content/1/Abschnitt%20I.pdf?forcedownload=1">PDF</a> <img src="${P}/mod_page/content/1/bild.png?preview=tinyicon&amp;x=1"> <a href="${P}/mod_page/content/1/bild.png">groß</a></p>`;
  const moodle = fakeMoodle({ contents: [{ name: 'Woche 1', summary: `<a href="${P}/course/section/1/Ablauf.pdf">Ablauf</a>`, modules: [
    { modname: 'lti', name: 'Vorl-1 Aufzeichnung', url: 'https://moodle.test/mod/lti/view.php?id=5' },
    { modname: 'page', name: 'Material Abschnitt I', url: 'https://moodle.test/mod/page/view.php?id=6', contents: [{ ...F('index.html'), fileurl: 'https://moodle.test/pluginfile.php/9/mod_page/content/1/index.html' }] },
    { modname: 'folder', name: 'CALPHAD', description: `<a href="${P}/mod_folder/intro/Film.mp4?forcedownload=1">Film</a>`, url: 'https://moodle.test/mod/folder/view.php?id=7', contents: [F('Fe-C.TDB'), F('boese.html'), F('daten.pxp')] },
  ] }] });
  moodle.download = async (u) => { moodle.downloads.push(u); return Buffer.from(u.includes('index.html') ? seite : '%PDF'); };
  const cfg = { ...config, dateitypen: [] };
  await runSync({ moodle, root, config: cfg, log: () => {}, titelHolen: async () => null });
  const w = join(root, 'public/files/cloud/Physik I/Woche 1');
  assert.equal(JSON.parse(readFileSync(join(w, 'Vorl-1 Aufzeichnung.link'), 'utf8')).typ, 'video');
  assert.ok(existsSync(join(w, 'Ablauf.pdf')), 'Datei aus Abschnittstext');
  assert.ok(existsSync(join(w, 'Material Abschnitt I/Abschnitt I.pdf')), 'Datei aus Textseite');
  assert.ok(existsSync(join(w, 'Material Abschnitt I/bild.png')));
  assert.equal(moodle.downloads.filter((u) => u.includes('bild.png')).length, 1, 'Vorschau-Duplikat nur einmal');
  assert.ok(!existsSync(join(w, 'Material Abschnitt I/index.html')), 'Seiten-HTML selbst nicht speichern');
  assert.ok(existsSync(join(w, 'CALPHAD/Fe-C.TDB')) && existsSync(join(w, 'CALPHAD/daten.pxp')), 'neue Typen erlaubt');
  assert.ok(!existsSync(join(w, 'CALPHAD/boese.html')), 'HTML gesperrt');
  assert.equal(JSON.parse(readFileSync(join(w, 'Film.mp4.link'), 'utf8')).typ, 'video', 'Video aus Beschreibung als Link');
});
