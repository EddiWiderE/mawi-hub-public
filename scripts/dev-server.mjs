// Lokaler Testserver, der Vercel nachbildet (Middleware + statische Dateien + api/).
// Start: npm run dev  →  http://localhost:3000  (Login-Key lokal: "test")
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handle } from '../lib/gate.js';

const base = fileURLToPath(new URL('..', import.meta.url));
const pub = join(base, 'public');
const port = Number(process.env.PORT || 3000);
const env = {
  ACCESS_KEYS: process.env.ACCESS_KEYS || 'lokal:test',
  SESSION_SECRET: process.env.SESSION_SECRET || 'nur-lokal',
  CALENDAR_TOKEN: process.env.CALENDAR_TOKEN || 'kalender-lokal',
  VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY,
};
for (const [k, v] of Object.entries(env)) if (v && !process.env[k]) process.env[k] = v; // api/-Funktionen lesen process.env
process.chdir(base);

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ics': 'text/calendar',
};

async function fileResponse(path) {
  const candidates = path.endsWith('/') ? [path + 'index.html'] : [path, path + '.html'];
  for (const c of candidates) {
    const full = normalize(join(pub, decodeURIComponent(c)));
    if (!full.startsWith(pub)) break;
    try {
      if ((await stat(full)).isFile()) {
        return new Response(await readFile(full), { headers: { 'content-type': TYPES[extname(full)] || 'application/octet-stream' } });
      }
    } catch {}
  }
  return new Response('404', { status: 404 });
}

// Header aus vercel.json wie in Produktion setzen (z. B. X-Frame-Options), damit Fehler lokal auffallen
const VERCEL = JSON.parse(await readFile(join(base, 'vercel.json'), 'utf8'));
const vercelHeader = (pfad) => {
  const out = {};
  for (const regel of VERCEL.headers || []) {
    const re = new RegExp('^' + regel.source.replace(/\(\.\*\)/g, '(.*)').replace(/:\w+/g, '[^/]+') + '$');
    if (re.test(pfad)) for (const h of regel.headers) out[h.key] = h.value;
  }
  return out;
};

async function route(request) {
  const gate = await handle(request, env);
  if (gate.headers.get('x-middleware-next') !== '1') return gate;
  const { pathname } = new URL(request.url);
  const api = pathname.match(/^\/api\/([a-z-]+)$/);
  if (api) {
    try {
      const mod = await import(join(base, 'api', api[1] + '.js'));
      const fn = mod[request.method];
      return fn ? await fn(request) : new Response("405", { status: 405 });
    } catch {
      return new Response('404', { status: 404 });
    }
  }
  const antwort = await dateiOderSeite(pathname);
  for (const [k, v] of Object.entries(vercelHeader(pathname))) if (!antwort.headers.has(k)) antwort.headers.set(k, v);
  return antwort;
}

async function dateiOderSeite(pathname) {
  // wie vercel.json: /lernen/sim/<slug> → sim.html
  if (/^\/lernen\/sim\/[a-z0-9-]+$/.test(pathname)) return fileResponse('/sim.html');
  return fileResponse(pathname);
}

createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = await route(request);
  const headers = Object.fromEntries(response.headers);
  // Secure-Cookies funktionieren auf http://localhost nicht in jedem Browser
  if (headers['set-cookie']) headers['set-cookie'] = headers['set-cookie'].replace('; Secure', '');
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, () => console.log(`Mawi Hub lokal: http://localhost:${port}  (Key: ${env.ACCESS_KEYS})`));
