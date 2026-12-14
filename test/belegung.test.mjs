import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handle } from '../lib/gate.js';
import { darfKurs, filtereDaten, kursVonOrdner, KURS_ORDNER } from '../lib/belegung.js';

const env = { ACCESS_KEYS: 'eddi:e1,ida:t1,nora:l1,ben:x1', SESSION_SECRET: 's3cret' };
const req = (path, init = {}) => new Request('https://mawi.test' + path, init);
const passes = (res) => res.headers.get('x-middleware-next') === '1';
async function cookie(key) {
  const res = await handle(req('/api/login', { method: 'POST', body: new URLSearchParams({ key, next: '/' }) }), env);
  return res.headers.get('set-cookie').split(';')[0];
}

test('PC II und MaWi VI nur für Eddi, 3D-Druck nur für Ida/Finn/Noah (und Eddi), MaWi V nur Nora', () => {
  for (const k of ['PC', 'M6']) {
    assert.ok(darfKurs('eddi', k));
    for (const wer of ['ida', 'finn', 'noah', 'nora', 'ben', 'clara', 'greta', 'paul s.', 'paul h.', 'milan']) assert.ok(!darfKurs(wer, k), `${wer} ${k}`);
  }
  for (const wer of ['eddi', 'Ida', 'Finn', 'Noah']) assert.ok(darfKurs(wer, '3D'), wer);
  for (const wer of ['nora', 'ben', 'clara', 'greta', 'paul s.', 'paul h.', 'milan']) assert.ok(!darfKurs(wer, '3D'), wer);
  assert.ok(darfKurs('nora', 'MW5') && !darfKurs('ben', 'MW5'));
  assert.ok(darfKurs('ben', 'MW3') && darfKurs('ben', null));
});

test('Jeder Kursordner aus kurse.json ist einem Kurs zugeordnet', () => {
  const kurse = JSON.parse(readFileSync(new URL('../public/data/kurse.json', import.meta.url))).kurse;
  for (const k of kurse) if (k.ordner) assert.equal(kursVonOrdner(k.ordner), k.kuerzel, k.ordner);
  const cloud = JSON.parse(readFileSync(new URL('../public/data/cloud.json', import.meta.url)));
  for (const k of [...cloud.kurse, ...cloud.archiv]) assert.ok(KURS_ORDNER[k.name], `Ordner ohne Kurs: ${k.name}`);
});

test('Listen werden je Zugang gefiltert', () => {
  const cloud = { kurse: [{ name: 'Physikalische Chemie II' }, { name: 'Materialwissenschaft III' }, { name: 'Einführung 3D-Druck und Additive Fertigung' }], archiv: [{ name: 'Materialwissenschaft III' }] };
  assert.deepEqual(filtereDaten('cloud', cloud, 'ben').kurse.map((k) => k.name), ['Materialwissenschaft III']);
  assert.deepEqual(filtereDaten('cloud', cloud, 'ida').kurse.map((k) => k.name), ['Materialwissenschaft III', 'Einführung 3D-Druck und Additive Fertigung']);
  assert.equal(filtereDaten('cloud', cloud, 'eddi').kurse.length, 3);
  const ha = { aufgaben: [{ kurs: 'PC' }, { kurs: 'TM' }, { kurs: '3D' }] };
  assert.deepEqual(filtereDaten('hausaufgaben', ha, 'noah').aufgaben.map((a) => a.kurs), ['TM', '3D']);
  const t = { vorlesungen: [{ kurs: 'M6' }, { kurs: 'Gp' }], klausuren: [{ kurs: 'MW5' }, { kurs: 'M3' }] };
  const nora = filtereDaten('termine', t, 'nora');
  assert.deepEqual([nora.vorlesungen.map((v) => v.kurs), nora.klausuren.map((k) => k.kurs)], [['Gp'], ['MW5', 'M3']]);
});

test('Server: fremde Kursdateien und ungefilterte Listen gesperrt', async () => {
  const ben = await cookie('x1'), eddi = await cookie('e1'), ida = await cookie('t1');
  const mit = (c) => ({ headers: { cookie: c } });
  const pc = '/files/cloud/' + encodeURIComponent('Physikalische Chemie II') + '/Skript/a.pdf';
  const druck = '/files/cloud/' + encodeURIComponent('Einführung 3D-Druck und Additive Fertigung') + '/b.pdf';
  assert.equal((await handle(req(pc, mit(ben)), env)).status, 403);
  assert.equal((await handle(req(druck, mit(ben)), env)).status, 403);
  assert.ok(passes(await handle(req(druck, mit(ida)), env)));
  assert.equal((await handle(req(pc, mit(ida)), env)).status, 403);
  assert.ok(passes(await handle(req(pc, mit(eddi)), env)));
  assert.ok(passes(await handle(req('/files/mawicloud/' + encodeURIComponent('Materialwissenschaft III') + '/x.pdf', mit(ben)), env)));
  assert.equal((await handle(req('/files/hausaufgaben/' + encodeURIComponent('Materialwissenschaft VI') + '/x.pdf', mit(ben)), env)).status, 403);
  for (const n of ['cloud', 'hausaufgaben', 'nachrichten', 'termine']) assert.equal((await handle(req(`/data/${n}.json`, mit(eddi)), env)).status, 403, n);
  assert.ok(passes(await handle(req('/data/kurse.json', mit(ben)), env)));
  assert.ok(passes(await handle(req('/api/daten?n=cloud', mit(ben)), env)));
});

test('api/daten liefert nur eigene Kurse', async () => {
  Object.assign(process.env, env);
  const { GET } = await import('../api/daten.js');
  const ben = await cookie('x1');
  const r = await GET(req('/api/daten?n=cloud', { headers: { cookie: ben } }));
  const namen = (await r.json()).kurse.map((k) => k.name);
  assert.ok(namen.includes('Materialwissenschaft III'));
  assert.ok(!namen.some((n) => /Physikalische|Materialwissenschaft VI|Materialwissenschaft V$|3D/.test(n)), namen.join());
  assert.equal((await GET(req('/api/daten?n=cloud'))).status, 401);
  assert.equal((await GET(req('/api/daten?n=../../x', { headers: { cookie: ben } }))).status, 400);
});

test('Neue Zugänge: Pflichtfächer, Mia ohne GP II aber mit MaWi VI, GP-II-Gruppen', async () => {
  const { kurseFuer, gp2GruppeFuer } = await import('../lib/belegung.js');
  for (const n of ['Leo', 'Karl', 'Oskar', 'Anton', 'Elias', 'Jan']) {
    assert.deepEqual(kurseFuer(n), ['MW3', 'M3', 'Me', 'Gp', 'TM'], n);
    assert.ok(!darfKurs(n, '3D') && !darfKurs(n, 'M6') && !darfKurs(n, 'PC'), n);
  }
  assert.deepEqual(kurseFuer('Mia'), ['MW3', 'M3', 'Me', 'TM', 'M6']);
  assert.ok(darfKurs('Mia', 'M6') && !darfKurs('Mia', 'Gp') && !darfKurs('Mia', 'PC'));
  assert.equal(gp2GruppeFuer('Mia'), null);
  assert.deepEqual(kurseFuer('Elyas'), kurseFuer('Elias'));
  assert.equal(gp2GruppeFuer('Elyas'), '4');
  assert.deepEqual(['Anton', 'Elias', 'Jan', 'Leo', 'Oskar', 'Karl'].map(gp2GruppeFuer), ['4', '4', '4', '12', '12', '12']);
});

test('„Elyas“ in ACCESS_KEYS wird als „Elias“ angemeldet', async () => {
  const env2 = { ACCESS_KEYS: 'eddi:e1,Elyas:m1', SESSION_SECRET: 's3cret' };
  const res = await handle(req('/api/login', { method: 'POST', body: new URLSearchParams({ key: 'm1', next: '/' }) }), env2);
  const c = res.headers.get('set-cookie').split(';')[0];
  const me = await (await handle(req('/api/me', { headers: { cookie: c } }), env2)).json();
  assert.equal(me.name, 'Elias');
  assert.deepEqual(me.kurse, ['MW3', 'M3', 'Me', 'Gp', 'TM']);
  assert.equal(me.gp2Gruppe, '4');
});
