// Simulationen in WebKit (Safari), Firefox und Chromium prüfen – läuft im GitHub-Runner gegen den lokalen Testserver.
//   node scripts/browser-test.mjs   (Testserver muss auf PORT laufen, Login-Key „test“)
import { chromium, firefox, webkit, devices } from 'playwright';
import { readFileSync } from 'node:fs';

const BASIS = `http://localhost:${process.env.PORT || 3130}`;
const sims = JSON.parse(readFileSync(new URL('../public/data/sims.json', import.meta.url))).simulations.filter((s) => !s.geplant);
const ziele = [
  ['Chromium', chromium, {}], ['Firefox', firefox, {}], ['WebKit (Safari)', webkit, {}],
  ['iPhone 13 (Safari)', webkit, devices['iPhone 13']], ['Pixel 7 (Chrome)', chromium, devices['Pixel 7']],
];
let probleme = 0;
const nurBrowser = process.argv[2]; // z. B. „WebKit“ – nur diesen Browser testen
const mitZeit = (ms, versprechen, was) => Promise.race([versprechen, new Promise((_, nein) => setTimeout(() => nein(new Error(`${was}: nach ${ms / 1000} s abgebrochen`)), ms))]);
for (const [name, typ, geraet] of ziele.filter(([n]) => !nurBrowser || n.startsWith(nurBrowser))) {
  const start = Date.now();
  const browser = await typ.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...geraet });
  ctx.setDefaultTimeout(8000);
  ctx.setDefaultNavigationTimeout(15000);
  // Fehler aus allen Frames (auch aus dem iframe) einsammeln
  await ctx.addInitScript(() => {
    window.addEventListener('error', (e) => console.error('JS-Fehler: ' + e.message + (e.filename ? ' @ ' + e.filename.split('/').pop() + ':' + e.lineno : '')));
    window.addEventListener('unhandledrejection', (e) => console.error('Promise: ' + (e.reason && e.reason.message || e.reason)));
  });
  const p = await ctx.newPage();
  const meldungen = [];
  p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|mathjax|cdn\.jsdelivr|ERR_|Failed to load resource/i.test(m.text())) meldungen.push(m.text()); });
  console.log(`\n===== ${name} (${browser.version()}) =====`);
  try {
    await p.goto(`${BASIS}/login`, { waitUntil: 'domcontentloaded' });
    await p.fill('input[type=password], input[name=key]', 'test');
    await Promise.all([p.waitForURL(`${BASIS}/`, { waitUntil: 'commit' }), p.keyboard.press('Enter')]);
  } catch (e) { console.log('✗ Login: ' + e.message.split('\n')[0]); probleme++; await browser.close(); continue; }
  for (const s of sims) {
    meldungen.length = 0;
    const t0 = Date.now();
    await p.goto(`${BASIS}/lernen/sim/${s.slug}`, { waitUntil: 'domcontentloaded' }).catch((e) => meldungen.push('Laden: ' + e.message.split('\n')[0]));
    await p.waitForTimeout(2000);
    const r = await mitZeit(8000, p.evaluate(() => {
      const f = document.getElementById('sim-rahmen');
      const box = f.getBoundingClientRect();
      let doc = null; try { doc = f.contentDocument; } catch {}
      const inhalt = doc && doc.body ? doc.body.innerText.trim().length : -1;
      const svgCanvas = doc ? doc.querySelectorAll('svg, canvas').length : 0;
      return { hoehe: Math.round(box.height), breite: Math.round(box.width), titel: doc ? doc.title : '(kein Zugriff)', inhalt, grafik: svgCanvas, ueberlauf: doc ? doc.documentElement.scrollWidth > doc.documentElement.clientWidth + 2 : null };
    }), 'Auswertung').catch((e) => { meldungen.push(e.message); return { hoehe: 0, breite: 0, inhalt: -1, grafik: 0 }; });
    // Modus-Wechsel per Chip
    let modus = '-';
    if (s.modes.length > 1) {
      // wie ein Tipp auf den Chip (ohne Playwrights Warten auf Animationsframes)
      await mitZeit(4000, p.evaluate((id) => document.querySelector(`#sim-modi [data-modus="${id}"]`).click(), s.modes[1].id), 'Modus-Chip').catch((e) => meldungen.push(e.message));
      await p.waitForTimeout(500);
      modus = await mitZeit(4000, p.evaluate(() => { try { return document.getElementById('sim-rahmen').contentWindow.location.hash; } catch { return '?'; } }), 'Modus').catch(() => '?');
    }
    const ok = r.inhalt > 50 && r.hoehe > 400 && r.grafik > 0 && !meldungen.length;
    if (!ok) probleme++;
    console.log(`${ok ? '✓' : '✗'} ${s.slug.padEnd(26)} ${((Date.now() - t0) / 1000).toFixed(1)} s, Rahmen ${r.breite}×${r.hoehe}, Text ${r.inhalt}, Grafiken ${r.grafik}, Modus ${modus}${r.ueberlauf ? ', ⚠ zu breit' : ''}${meldungen.length ? '\n     ' + [...new Set(meldungen)].slice(0, 4).join('\n     ') : ''}`);
  }
  await mitZeit(10000, browser.close(), 'Schließen').catch(() => {});
  console.log(`(${name}: ${Math.round((Date.now() - start) / 1000)} s)`);
}
console.log(`\n${probleme ? `::warning::${probleme} Probleme` : 'Alles in Ordnung'}`);
process.exit(0);
