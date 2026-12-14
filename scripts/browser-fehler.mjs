// Jede Simulation direkt (ohne Rahmen) in WebKit und Chromium öffnen und JS-Fehler + Umfang vergleichen.
import { chromium, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
const BASIS = `http://localhost:${process.env.PORT || 3130}`;
const sims = JSON.parse(readFileSync(new URL('../public/data/sims.json', import.meta.url))).simulations.filter((s) => !s.geplant);
const zeit = (ms, p) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('Zeitlimit')), ms))]);
for (const [name, typ] of [['WebKit', webkit], ['Chromium', chromium]]) {
  const b = await typ.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); ctx.setDefaultTimeout(8000);
  const p = await ctx.newPage(); const fehler = [];
  p.on('pageerror', (e) => fehler.push(`${e.name}: ${e.message}${e.stack ? ' | ' + e.stack.split('\n').slice(0, 2).join(' ') : ''}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource/.test(m.text())) fehler.push('console: ' + m.text()); });
  await p.goto(`${BASIS}/login`, { waitUntil: 'domcontentloaded' }); await p.fill('input[type=password], input[name=key]', 'test');
  await Promise.all([p.waitForURL(`${BASIS}/`, { waitUntil: 'commit' }), p.keyboard.press('Enter')]);
  console.log(`\n===== ${name} ${b.version()} – direkt =====`);
  for (const s of sims) {
    fehler.length = 0;
    await p.goto(`${BASIS}${s.file}`, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch((e) => fehler.push('Laden: ' + e.message.split('\n')[0]));
    await p.waitForTimeout(1800);
    const r = await zeit(6000, p.evaluate(() => ({ text: document.body ? document.body.innerText.trim().length : -1, knoepfe: document.querySelectorAll('button, input').length }))).catch(() => ({ text: -1, knoepfe: -1 }));
    console.log(`${fehler.length ? '✗' : '✓'} ${s.slug.padEnd(26)} Text ${r.text}, Bedienelemente ${r.knoepfe}${fehler.length ? '\n     ' + [...new Set(fehler)].slice(0, 3).join('\n     ') : ''}`);
  }
  await zeit(8000, b.close()).catch(() => {});
}
process.exit(0);
