// Vorschaubilder der Simulationen für die Kacheln auf /lernen erzeugen (public/img/sims/<slug>.jpg).
//   node scripts/sim-vorschau.mjs [slug …]   – braucht Playwright (Chromium), liest die Dateien direkt von der Platte
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const wurzel = fileURLToPath(new URL('../public', import.meta.url));
const { simulations } = JSON.parse(readFileSync(`${wurzel}/data/sims.json`, 'utf8'));
const nur = process.argv.slice(2);
mkdirSync(`${wurzel}/img/sims`, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 0.5, colorScheme: 'dark' });
await ctx.route(/^https?:/, (r) => r.abort()); // offline: keine CDN-/Schrift-Anfragen
for (const s of simulations.filter((x) => !x.geplant && (!nur.length || nur.includes(x.slug)))) {
  const p = await ctx.newPage();
  await p.goto(`file://${wurzel}${s.file}`).catch(() => {});
  await p.waitForTimeout(2500);
  // Kopfzeile/Navigation der Simulation ausblenden, damit die Grafik im Bild ist
  await p.evaluate(() => { document.querySelectorAll('header, nav, .topbar, .back').forEach((el) => { if (el.getBoundingClientRect().top < 80 && el.offsetHeight < 140) el.style.display = 'none'; }); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${wurzel}/img/sims/${s.slug}.jpg`, type: 'jpeg', quality: 72 });
  console.log('✓', s.slug);
  await p.close();
}
await browser.close();
