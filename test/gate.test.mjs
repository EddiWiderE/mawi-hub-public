import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { handle } from '../lib/gate.js';
import { buildCalendar, sicher, termineAm, findetStatt } from '../public/js/ics.js';
import { parseFeed } from '../api/news.js';
import { buildIndex } from '../scripts/build-index.mjs';

const env = { ACCESS_KEYS: 'eddi:richtig123,nora:zweiter456', SESSION_SECRET: 's3cret', CALENDAR_TOKEN: 'kal' };
const req = (path, init = {}) => new Request('https://mawi.test' + path, init);
const passes = (res) => res.headers.get('x-middleware-next') === '1';

async function login(key, extraEnv = env) {
  const body = new URLSearchParams({ key, next: '/#cloud' });
  return handle(req('/api/login', { method: 'POST', body }), extraEnv);
}
const cookieOf = (res) => res.headers.get('set-cookie').split(';')[0];

test('geschützte Seiten leiten ohne Login zur Login-Seite', async () => {
  const res = await handle(req('/'), env);
  assert.equal(res.status, 303);
  assert.match(res.headers.get('location'), /^\/login\?next=/);
  assert.equal((await handle(req('/files/cloud/a.pdf'), env)).status, 401);
  assert.equal((await handle(req('/data/termine.json'), env)).status, 401);
});

test('Login-Seite und Design-Dateien sind öffentlich', async () => {
  for (const p of ['/login', '/login.html', '/css/style.css', '/js/lattice.js', '/js/vendor/three.module.min.js', '/img/favicon.svg']) {
    assert.ok(passes(await handle(req(p), env)), p);
  }
  assert.ok(!passes(await handle(req('/js/app.js'), env)));
});

test('falscher Key wird abgelehnt', async () => {
  const res = await login('falsch');
  assert.equal(res.status, 303);
  assert.match(res.headers.get('location'), /fehler=1/);
  assert.equal(res.headers.get('set-cookie'), null);
});

test('richtiger Key setzt Cookie und öffnet die Seite', async () => {
  const res = await login('richtig123');
  assert.equal(res.headers.get('location'), '/#cloud');
  assert.match(res.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax/);
  const ok = await handle(req('/files/cloud/a.pdf', { headers: { cookie: cookieOf(res) } }), env);
  assert.ok(passes(ok));
  const me = await handle(req('/api/me', { headers: { cookie: cookieOf(res) } }), env);
  assert.deepEqual(await me.json(), { name: 'eddi', kalenderToken: 'kal', vapidPublicKey: null, kurse: null, gp2Gruppe: '3', verborgen: ['Bio', 'Sw'] });
});

test('gefälschtes oder abgelaufenes Cookie wird abgelehnt', async () => {
  const c = cookieOf(await login('richtig123'));
  const manipuliert = c.slice(0, -2) + 'xx';
  assert.equal((await handle(req('/data/x.json', { headers: { cookie: manipuliert } }), env)).status, 401);
  const spaeter = Date.now() + 31 * 864e5;
  assert.equal((await handle(req('/data/x.json', { headers: { cookie: c } }), env, spaeter)).status, 401);
  const andererSecret = { ...env, SESSION_SECRET: 'neu' };
  assert.equal((await handle(req('/data/x.json', { headers: { cookie: c } }), andererSecret)).status, 401);
});

test('entfernter Key beendet seine Sessions (Rotation)', async () => {
  const c = cookieOf(await login('zweiter456'));
  const rotiert = { ...env, ACCESS_KEYS: 'eddi:richtig123,nora:neuerKey789' };
  assert.equal((await handle(req('/data/x.json', { headers: { cookie: c } }), rotiert)).status, 401);
  assert.ok(passes(await handle(req('/data/x.json', { headers: { cookie: c } }), env)));
});

test('Open-Redirect über next wird verhindert', async () => {
  const body = new URLSearchParams({ key: 'richtig123', next: '//evil.example' });
  const res = await handle(req('/api/login', { method: 'POST', body }), env);
  assert.equal(res.headers.get('location'), '/');
});

test('Kalender-Abo nur mit gültigem Token', async () => {
  assert.ok(passes(await handle(req('/api/calendar?token=kal'), env)));
  assert.equal((await handle(req('/api/calendar?token=nein'), env)).status, 401);
});

test('ohne Konfiguration kommt eine klare Fehlermeldung', async () => {
  const res = await handle(req('/'), {});
  assert.equal(res.status, 500);
});

test('ICS: Vorlesungen wöchentlich mit Pausen, Ausfällen und Raumwechsel', () => {
  const termine = JSON.parse(readFileSync(new URL('../public/data/termine.json', import.meta.url)));
  const { events } = JSON.parse(readFileSync(new URL('../public/data/events.json', import.meta.url)));
  const ics = buildCalendar({ termine, events }, { now: Date.UTC(2026, 9, 7) });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  // MaWi III dienstags ab 13.10., Pause 19.12.–10.01. ausgelassen
  assert.match(ics, /DTSTART;TZID=Europe\/Berlin:20261013T095000/);
  for (const d of ['20261222', '20261229', '20270105']) assert.match(ics, new RegExp(`EXDATE;TZID=Europe/Berlin:${d}T095000`));
  // Ausfall TM-Übung 15.12., Raumwechsel Mathe III 17.12.
  assert.match(ics, /EXDATE;TZID=Europe\/Berlin:20261215T114000/);
  assert.match(ics.replace(/\r\n /g, ''), /Am 17\.12\.2026 in L202\/C8/);
  assert.match(ics, /SUMMARY:Technische Mechanik für MaWis \(Übung\)/);
  // nur bestätigte Klausuren, keine vorläufigen oder offenen
  assert.match(ics, /SUMMARY:Klausur: Mathematik III \(Bau\)/);
  assert.doesNotMatch(ics, /SUMMARY:Klausur: Materialwissenschaft V/); // noch ohne Datum
  const vevents = ics.match(/BEGIN:VEVENT/g).length;
  assert.equal(vevents, termine.vorlesungen.length + termine.klausuren.filter(sicher).length + events.length);
  for (const line of ics.split('\r\n')) assert.ok(line.length <= 75, line);
  const nurKlausuren = buildCalendar({ termine, events }, { nur: 'klausuren' });
  assert.equal(nurKlausuren.match(/BEGIN:VEVENT/g).length, termine.klausuren.filter(sicher).length);
});

test('findetStatt: Zeitraum, Pause, Ausfall, Einzeltermin, 14-täglich', () => {
  const termine = JSON.parse(readFileSync(new URL('../public/data/termine.json', import.meta.url)));
  const am = (iso) => termineAm(termine, iso).map((v) => v.id).sort();
  assert.deepEqual(am('2026-10-14'), ['3d-vl', 'gp-einf', 'tm-vl-mi']);
  assert.deepEqual(am('2026-10-21'), ['3d-vl', 'gp-mi', 'tm-vl-mi']);
  assert.ok(!am('2026-12-15').includes('tm-ue-di'));
  assert.deepEqual(am('2026-12-22'), []);
  assert.ok(!am('2026-10-15').includes('me-ue-do'));
  assert.ok(am('2026-10-22').includes('me-ue-do'));
  const sem = { start: '2026-10-12', ende: '2027-02-12' };
  const v = { tag: 'Fr', rhythmus: '14-täglich' };
  assert.ok(findetStatt(v, sem, '2026-10-16'));
  assert.ok(!findetStatt(v, sem, '2026-10-23'));
  assert.ok(findetStatt(v, sem, '2026-10-30'));
});

test('News-Parser liest RSS 2.0 und RDF', () => {
  const rss = `<rss><channel><item><title><![CDATA[New <b>alloy</b> &amp; steel]]></title><link>https://x.org/a</link>
    <pubDate>Tue, 06 Oct 2026 10:00:00 GMT</pubDate><description>Text &lt;p&gt;</description></item></channel></rss>`;
  const [a] = parseFeed(rss, 'Test');
  assert.equal(a.titel, 'New alloy & steel');
  assert.equal(a.link, 'https://x.org/a');
  assert.equal(a.datum, '2026-10-06T10:00:00.000Z');
  const rdf = `<rdf:RDF><item rdf:about="https://n.com/b"><title>Graphene</title><link>https://n.com/b</link><dc:date>2026-10-05</dc:date></item></rdf:RDF>`;
  assert.equal(parseFeed(rdf, 'Nature')[0].titel, 'Graphene');
});

test('Datei-Index gruppiert nach Kurs und Ordner', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mawi-'));
  mkdirSync(join(dir, 'Physik I', 'Altklausuren'), { recursive: true });
  writeFileSync(join(dir, 'Physik I', 'Altklausuren', 'WS24_ueberarbeitet.pdf'), 'x');
  writeFileSync(join(dir, 'Physik I', 'Skript.pdf'), 'xx');
  writeFileSync(join(dir, '.gitkeep'), '');
  const { kurse } = buildIndex(dir);
  assert.equal(kurse.length, 1);
  assert.equal(kurse[0].name, 'Physik I');
  assert.deepEqual(kurse[0].ordner.map((o) => o.name), ['', 'Altklausuren']);
  assert.equal(kurse[0].ordner[1].dateien[0].ueberarbeitet, true);
});

test('Datei-Index: fehlender Ordner ergibt leere Liste', () => {
  assert.deepEqual(buildIndex(join(tmpdir(), 'gibt-es-nicht-' + Date.now())).kurse, []);
});
