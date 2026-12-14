// Wegbeschreibungen im Gebäude („vom Haupteingang die Treppe rechts in den 1. Stock …“), von der Gruppe eingetragen.
import { raeumeIn, raumSchluessel } from '../public/js/raum.js';

const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');

export function pruefeRaum(s) {
  const [r] = raeumeIn(String(s || '').slice(0, 40));
  return r ? raumSchluessel(r) : null;
}

export function pruefeWeg(e = {}, nutzer, jetzt = Date.now()) {
  const raum = pruefeRaum(e.raum);
  if (!raum) return { fehler: 'Unbekannter Raum.' };
  const beschreibung = text(e.text, 600);
  if (beschreibung.length < 10) return { fehler: 'Bitte den Weg kurz beschreiben (mind. 10 Zeichen).' };
  return { raum, weg: { id: `w-${jetzt.toString(36)}-${Math.random().toString(36).slice(2, 6)}`, text: beschreibung, von: text(nutzer, 40) || 'unbekannt', erstellt: jetzt } };
}

export const darfLoeschenWeg = (w, nutzer) => !!nutzer && (w.von === nutzer || String(nutzer).toLowerCase() === 'eddi');
