import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { handle } from '../lib/gate.js';
import { SIM_KURS } from '../lib/belegung.js';

const lies = (p) => JSON.parse(readFileSync(new URL(`../public/${p}`, import.meta.url)));
const reg = lies('data/sims.json');
const kurse = lies('data/kurse.json').kurse.map((k) => k.kuerzel);

test('Jede Simulation hat ihre Datei (oder ist als „kommt noch“ markiert) und einen Kurs', () => {
  for (const s of reg.simulations) {
    assert.equal(s.file, `/sims/${s.slug}.html`, s.slug);
    if (!s.geplant) assert.ok(existsSync(new URL(`../public${s.file}`, import.meta.url)), `Datei fehlt: ${s.file}`);
    const kurs = reg.kursKuerzel[s.course];
    assert.ok(kurse.includes(kurs), `${s.course} → ${kurs}`);
    assert.equal(SIM_KURS[s.slug], kurs, `SIM_KURS für ${s.slug}`);
    for (const m of s.modes) assert.equal(m.url, `${s.file}#${m.id}`);
  }
});

test('Karteikarten verweisen nur auf vorhandene Simulationen und Modi', () => {
  const karten = lies('data/sim-karten.json');
  const nrs = new Set(lies('data/lernen-mw3.json').karten.map((k) => String(k.nr)));
  for (const [nr, ziel] of Object.entries(karten.mw3)) {
    assert.ok(nrs.has(nr), `Karte ${nr}`);
    const [slug, modus] = ziel.split('#');
    const s = reg.simulations.find((x) => x.slug === slug);
    assert.ok(s && !s.geplant, ziel);
    if (modus) assert.ok(s.modes.some((m) => m.id === modus), ziel);
  }
});

test('MaWi-V-Simulationen nur für Nora und Eddi', async () => {
  const env = { ACCESS_KEYS: 'eddi:e1,nora:l1,ben:x1', SESSION_SECRET: 's3cret' };
  const req = (path, init = {}) => new Request('https://mawi.test' + path, init);
  const cookie = async (key) => (await handle(req('/api/login', { method: 'POST', body: new URLSearchParams({ key, next: '/' }) }), env)).headers.get('set-cookie').split(';')[0];
  const mit = async (key) => ({ headers: { cookie: await cookie(key) } });
  const ok = (r) => r.headers.get('x-middleware-next') === '1';
  assert.equal((await handle(req('/sims/diffusions-labor.html', await mit('x1')), env)).status, 403);
  assert.ok(ok(await handle(req('/sims/diffusions-labor.html', await mit('l1')), env)));
  assert.ok(ok(await handle(req('/sims/diffusions-labor.html', await mit('e1')), env)));
  assert.ok(ok(await handle(req('/sims/balken-studio.html', await mit('x1')), env)));
  assert.equal((await handle(req('/sims/balken-studio.html'), env)).status, 303, 'ohne Login zur Anmeldung');
});

test('Simulationen dürfen auf der eigenen Seite eingebettet werden (sonst bleibt der Rahmen leer)', () => {
  const v = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
  const fuer = (pfad) => v.headers.filter((r) => new RegExp('^' + r.source.replace(/\(\.\*\)/g, '(.*)') + '$').test(pfad)).flatMap((r) => r.headers);
  for (const pfad of ['/sims/balken-studio.html', '/sim']) {
    const h = Object.fromEntries(fuer(pfad).map((x) => [x.key.toLowerCase(), x.value]));
    assert.notEqual(h['x-frame-options'], 'DENY', pfad);
    assert.ok(!h['content-security-policy'] || /frame-ancestors 'self'/.test(h['content-security-policy']), pfad);
    assert.ok(h['x-frame-options'] === 'SAMEORIGIN', 'fremde Seiten sollen den Hub weiter nicht einbetten dürfen');
  }
});
