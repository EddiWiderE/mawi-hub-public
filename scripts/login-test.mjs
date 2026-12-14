// Live-Prüfung der Zugänge: meldet sich mit „Name:Key,…“ (aus LOGIN_TEST) auf SITE_URL an
// und zeigt nur Name, Ergebnis und Kurse – nie die Keys.
import { readFileSync } from 'node:fs';
const site = process.env.SITE_URL;
// Zugänge aus den Laufdaten (workflow_dispatch-Eingabe) – nicht aus der Umgebung, damit sie nicht im Log stehen
let roh = process.env.LOGIN_TEST || '';
try { roh ||= JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')).inputs?.zugaenge || ''; } catch {}
for (const x of roh.split(',')) if (x.includes(':')) console.log(`::add-mask::${x.slice(x.indexOf(':') + 1).trim()}`);
const paare = roh.split(',').map((s) => s.trim()).filter(Boolean).map((s) => [s.slice(0, s.indexOf(':')), s.slice(s.indexOf(':') + 1)]);
if (!site || !paare.length) { console.log('::error::SITE_URL oder Zugänge fehlen'); process.exit(1); }
let fehler = 0;
for (const [name, key] of paare) {
  const r = await fetch(`${site}/api/login`, { method: 'POST', redirect: 'manual', body: new URLSearchParams({ key, next: '/' }) });
  const ort = r.headers.get('location') || '';
  const cookie = (r.headers.get('set-cookie') || '').split(';')[0];
  if (!cookie || /fehler=1/.test(ort)) { fehler++; console.log(`✗ ${name.padEnd(8)} Anmeldung abgelehnt (HTTP ${r.status})`); continue; }
  const me = await fetch(`${site}/api/me`, { headers: { cookie } }).then((x) => x.json()).catch(() => null);
  const cloud = await fetch(`${site}/api/daten?n=cloud`, { headers: { cookie } }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
  const seite = await fetch(`${site}/`, { headers: { cookie }, redirect: 'manual' });
  const passt = me?.name === name;
  if (!passt) fehler++;
  console.log(`${passt ? '✓' : '✗'} ${name.padEnd(8)} angemeldet als „${me?.name}“ · Kurse ${me?.kurse ? me.kurse.join(', ') : 'alle'} · GP-II-Gruppe ${me?.gp2Gruppe ?? '–'} · Cloud ${cloud ? cloud.kurse.length + ' Kurse' : '–'} · Startseite HTTP ${seite.status}`);
}
console.log(fehler ? `::warning::${fehler} Zugänge mit Problemen` : `Alle ${paare.length} Zugänge funktionieren.`);
process.exit(fehler ? 1 : 0);
