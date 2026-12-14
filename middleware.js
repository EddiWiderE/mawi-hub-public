// Vercel Routing Middleware: läuft vor jeder Anfrage außer reinen Design-Dateien, also auch vor PDFs.
import { handle } from './lib/gate.js';

// Reine Design-Dateien (CSS, Bilder, three.js, Icons) sind ohnehin öffentlich (lib/gate.js) und
// werden direkt vom CDN ausgeliefert, ohne Middleware-Aufruf. Alles andere läuft durch die Zugangskontrolle.
export const config = {
  matcher: ['/((?!css/|img/|js/vendor/|favicon|manifest.webmanifest|robots.txt).*)'],
};

export default function middleware(request) {
  return handle(request, process.env);
}
