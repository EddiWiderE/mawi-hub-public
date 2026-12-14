// Push-Mitteilungen an alle angemeldeten Geräte – genutzt vom Moodle-Sync (api/push-send) und von „Termin melden“.
import webpush from 'web-push';
import { kurseFuer, verborgenFuer } from './belegung.js';

export async function sendePush(store, env, { titel = 'Mawi Hub', text = '', url = '/', kurse = null } = {}, { ausser = null } = {}) {
  webpush.setVapidDetails(env.VAPID_SUBJECT || 'mailto:mawi-hub@example.org', env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);
  const payload = JSON.stringify({ titel, text, url });

  let gesendet = 0;
  let entfernt = 0;
  const cache = new Map();
  const einstellungenVon = async (nutzer) => {
    // feste Belegung des Zugangs geht vor; sonst die eigene Kurswahl aus den Einstellungen
    const fest = kurseFuer(nutzer);
    if (!cache.has(nutzer)) cache.set(nutzer, fest ? { kurse: fest } : await store.einstellungen.get(nutzer).catch(() => null));
    return cache.get(nutzer);
  };
  let uebersprungen = 0;
  for (const [id, sub] of await store.all()) {
    if (ausser && sub.nutzer === ausser) continue; // z. B. wer den Termin selbst gemeldet hat
    if (!(await empfaengt(sub, kurse, einstellungenVon))) {
      uebersprungen++;
      continue;
    }
    try {
      await webpush.sendNotification(sub, payload, { TTL: 60 * 60 * 24 });
      gesendet++;
    } catch (e) {
      // Gerät hat Mitteilungen abbestellt oder App gelöscht
      if (e.statusCode === 404 || e.statusCode === 410) {
        await store.remove(id);
        entfernt++;
      }
    }
  }
  return { gesendet, entfernt, uebersprungen };
}

// Mitteilung nur an Geräte, deren Nutzer mindestens einen der betroffenen Kurse gewählt hat.
// Ohne Kursangabe (z. B. MaWi Cloud) oder ohne Kursauswahl beim Nutzer geht sie an alle.
export async function empfaengt(sub, kurse, einstellungenVon) {
  if (!Array.isArray(kurse) || !kurse.length || !sub.nutzer) return true;
  // betrifft nur Kurse, die dieser Zugang gar nicht hat (z. B. Biologie, Schwedisch)
  if (kurse.every((k) => verborgenFuer(sub.nutzer).includes(k))) return false;
  const e = await einstellungenVon(sub.nutzer);
  if (!e || !Array.isArray(e.kurse)) return true;
  return kurse.some((k) => e.kurse.includes(k));
}
