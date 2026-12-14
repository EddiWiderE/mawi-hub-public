// Erzeugt zufällige Login-Keys bzw. Secrets: node scripts/new-key.mjs [name ...]
import { randomBytes } from 'node:crypto';

const key = () => randomBytes(18).toString('base64url');
const namen = process.argv.slice(2);

if (namen.length === 0) {
  console.log(`SESSION_SECRET=${randomBytes(32).toString('base64url')}`);
  console.log(`CALENDAR_TOKEN=${key()}`);
  console.log(`ACCESS_KEYS=eddi:${key()}`);
} else {
  console.log(`ACCESS_KEYS=${namen.map((n) => `${n}:${key()}`).join(',')}`);
}
