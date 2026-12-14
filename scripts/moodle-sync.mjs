// Holt neue Dateien, Hausaufgaben und Ankündigungen aus Moodle in den Mawi Hub.
//   node scripts/moodle-sync.mjs           → Abgleich (braucht MOODLE_TOKEN)
//   node scripts/moodle-sync.mjs --kurse   → listet deine Moodle-Kurse mit IDs
// Läuft automatisch über .github/workflows/moodle-sync.yml
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMoodle, htmlToText, safeName } from '../lib/moodle.js';
import { ausblender } from '../lib/ausblenden.js';

const FARBEN = ['#5eead4', '#93c5fd', '#fca5a5', '#fcd34d', '#c4b5fd', '#86efac', '#f9a8d4', '#fdba74'];

const readJson = (file, fallback) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback);
const writeJson = (file, data) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
};
const iso = (sec) => (sec ? new Date(sec * 1000).toISOString() : null);
const ohneQuery = (u) => u.split('?')[0];

export async function runSync({ moodle, root, config, log = console.log, titelHolen = youtubeTitel, playlistHolen = youtubePlaylist }) {
  const pub = join(root, 'public');
  const statePath = join(root, 'sync', 'state.json');
  const state = readJson(statePath, { dateien: {} });
  const maxBytes = (config.maxDateiMB ?? 50) * 1e6;
  const ausgeblendet = ausblender(config.ausblenden);
  const typen = new Set((config.dateitypen ?? []).map((t) => t.toLowerCase()));
  const gesperrt = new Set((config.gesperrteTypen ?? GESPERRT).map((t) => t.toLowerCase()));
  // ordner = Kachel in der Cloud; unterordner legt einen Kurs in einen anderen (z. B. Statistik unter Mathematik III)
  const kurse = config.kurse.map((k) => ({
    ...k,
    ordner: safeName(k.ordner || k.name),
    pfad: [safeName(k.ordner || k.name), ...(k.unterordner ? [safeName(k.unterordner)] : [])],
    kuerzel: k.kuerzel || k.name.slice(0, 2),
  }));
  const byId = new Map(kurse.map((k) => [Number(k.moodleId), k]));
  const summary = { neueDateien: [], neueAufgaben: [], neueNachrichten: [], fehler: [] };

  async function speichern(kurs, ziel, datei) {
    const name = safeName(datei.filename);
    const ext = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
    if ((typen.size && !typen.has(ext)) || gesperrt.has(ext)) return null;
    const pfad = join(...ziel, name);
    if (ausgeblendet(relative(join(pub, 'files'), pfad))) return null;
    const rel = '/' + pfad.slice(pub.length + 1).split('/').map(encodeURIComponent).join('/');
    const key = `${kurs.moodleId}:${ohneQuery(datei.fileurl)}`;
    const stand = datei.timemodified || 0;
    if (state.dateien[key] === stand && existsSync(pfad)) return { name, pfad: rel };
    if (datei.filesize > maxBytes) {
      log(`  übersprungen (zu groß): ${name}`);
      return null;
    }
    try {
      const inhalt = await moodle.download(datei.fileurl);
      if (inhalt.length > maxBytes) {
        log(`  übersprungen (zu groß): ${name}`);
        return null;
      }
      mkdirSync(dirname(pfad), { recursive: true });
      writeFileSync(pfad, inhalt);
      const neu = state.dateien[key] === undefined;
      state.dateien[key] = stand;
      summary.neueDateien.push({ kurs: kurs.kuerzel, name, aktualisiert: !neu });
      log(`  ${neu ? 'neu' : 'aktualisiert'}: ${name}`);
      return { name, pfad: rel };
    } catch (e) {
      summary.fehler.push(`${kurs.kuerzel} ${name}: ${e.message}`);
      return null;
    }
  }

  // Videos und externe Links: als kleine .link-Datei (JSON) im passenden Ordner ablegen.
  // build-index macht daraus einen Eintrag, der direkt zu YouTube bzw. Moodle führt.
  async function verlinken(kurs, ziel, { titel, url, typ }) {
    const yt = typ === 'playlist' ? null : youtubeId(url);
    if (yt) {
      url = `https://www.youtube.com/watch?v=${yt}`;
      typ = 'youtube';
    }
    const key = `${kurs.moodleId}:link:${url}`;
    if (state.dateien[key]) return;
    if (yt && (!titel || /^video/i.test(titel))) titel = (await titelHolen(url)) || titel;
    const name = safeName(titel || url).slice(0, 100) + '.link';
    const pfad = join(...ziel, name);
    if (ausgeblendet(relative(join(pub, 'files'), pfad))) return;
    mkdirSync(dirname(pfad), { recursive: true });
    writeFileSync(pfad, JSON.stringify({ titel: titel || url, url, typ, ...(yt ? { youtube: yt } : {}) }, null, 2) + '\n');
    state.dateien[key] = 1;
    summary.neueDateien.push({ kurs: kurs.kuerzel, name: titel || url, aktualisiert: false });
    log(`  Link: ${titel || url}`);
  }

  // 1. Kursmaterial
  for (const kurs of kurse) {
    log(`Kurs ${kurs.kuerzel} (${kurs.moodleId})`);
    let sektionen;
    try {
      sektionen = await moodle.contents(kurs.moodleId);
    } catch (e) {
      summary.fehler.push(`${kurs.kuerzel}: ${e.message}`);
      continue;
    }
    // Dateien, die nur in Texten verlinkt sind (Abschnittstext, Beschreibung, Textseite)
    async function verlinkteDateien(html, ziel, seite) {
      for (const url of pluginfileLinks(html)) {
        let filename = url.split('/').pop();
        try { filename = decodeURIComponent(filename); } catch {}
        if (VIDEO.test(filename)) await verlinken(kurs, ziel, { titel: filename, url: seite || url, typ: 'video' });
        else await speichern(kurs, ziel, { filename, fileurl: url, timemodified: 0, filesize: 0 });
      }
    }
    for (const s of sektionen) {
      const sektion = [pub, 'files', 'cloud', ...kurs.pfad, safeName(s.name || 'Allgemein')];
      await verlinkteDateien(s.summary, sektion);
      for (const m of s.modules || []) {
        if (m.uservisible === false) continue;
        await verlinkteDateien(m.description, sektion, m.url);
        // Vorlesungsaufzeichnungen (Videoplattform/LTI) lassen sich nicht laden → Link zur Moodle-Seite
        if (m.modname === 'lti' && m.url) {
          await verlinken(kurs, sektion, { titel: m.name, url: m.url, typ: 'video' });
          continue;
        }
        // YouTube-Videos, die in Textfeldern/Beschreibungen eingebettet sind
        const ytListe = youtubeIds(m.description || '');
        if (m.modname === 'page') {
          const html = (m.contents || []).find((c) => c.type === 'file' && /\.html?$/i.test(c.filename || ''));
          const ordner = [...sektion, safeName(m.name)];
          if (html) {
            try {
              const text = (await moodle.download(html.fileurl)).toString('utf8');
              ytListe.push(...youtubeIds(text));
              await verlinkteDateien(text, ordner, m.url);
            } catch {}
          }
          // eingebettete Dateien der Textseite
          for (const c of m.contents || []) if (c.type === 'file' && c !== html) await speichern(kurs, ordner, c);
        }
        const eindeutig = [...new Set(ytListe)];
        for (const [i, id] of eindeutig.entries()) {
          const titel = m.modname === 'label' ? `Video ${i + 1}` : eindeutig.length > 1 ? `${m.name} (${i + 1})` : m.name;
          await verlinken(kurs, sektion, { titel, url: `https://www.youtube.com/watch?v=${id}`, typ: 'youtube' });
        }
        // Link-Aktivitäten (z. B. YouTube-Playlist, Skript-Webseite)
        if (m.modname === 'url') {
          const ziel = (m.contents || []).find((c) => c.type === 'url')?.fileurl;
          if (!ziel || !/^https?:/.test(ziel)) continue;
          const liste = playlistId(ziel);
          if (liste) {
            // Playlist: Link zur Playlist + jedes Video einzeln (nummeriert) in einem eigenen Ordner
            await verlinken(kurs, sektion, { titel: m.name, url: `https://www.youtube.com/playlist?list=${liste}`, typ: 'playlist' });
            const videos = await playlistHolen(liste, log);
            if (!videos.length) log(`  Playlist ${liste}: Videos konnten nicht gelesen werden – nur Playlist-Link`);
            if (config.playlistProbelauf) {
              log(`  Probelauf: ${videos.length} Videos gefunden:\n${videos.map((v, i) => `    ${i + 1}. ${v.titel} (${v.id})`).join('\n')}`);
              continue;
            }
            const breite = String(videos.length).length;
            for (const [i, v] of videos.entries()) {
              await verlinken(kurs, [...sektion, safeName(m.name)], { titel: `${String(i + 1).padStart(breite, '0')} · ${v.titel}`, url: `https://www.youtube.com/watch?v=${v.id}`, typ: 'youtube' });
            }
          } else await verlinken(kurs, sektion, { titel: m.name, url: ziel, typ: 'link' });
          continue;
        }
        if (!['resource', 'folder'].includes(m.modname)) continue;
        for (const c of m.contents || []) {
          if (c.type !== 'file') continue;
          const ziel = [...sektion];
          if (m.modname === 'folder') ziel.push(safeName(m.name), ...(c.filepath || '/').split('/').filter(Boolean).map(safeName));
          // Videos und zu große Dateien nicht hochladen, sondern auf Moodle verlinken
          const zuGross = c.filesize > maxBytes;
          if ((VIDEO.test(c.filename || '') || zuGross) && m.url) {
            await verlinken(kurs, ziel, { titel: c.filename || m.name, url: m.url, typ: VIDEO.test(c.filename || '') ? 'video' : 'moodle' });
            continue;
          }
          await speichern(kurs, ziel, c);
        }
      }
    }
  }

  const ids = kurse.map((k) => Number(k.moodleId));

  // 2. Hausaufgaben (Aufgaben-Aktivitäten mit Abgabetermin)
  const haPath = join(pub, 'data', 'hausaufgaben.json');
  const ha = readJson(haPath, { aufgaben: [] });
  const alteIds = new Set(ha.aufgaben.map((a) => a.id));
  try {
    const { courses = [] } = await moodle.assignments(ids);
    const auto = [];
    for (const c of courses) {
      const kurs = byId.get(Number(c.id));
      if (!kurs) continue;
      for (const a of c.assignments || []) {
        const dateien = [];
        for (const f of a.introattachments || []) {
          const d = await speichern(kurs, [pub, 'files', 'hausaufgaben', ...kurs.pfad], f);
          if (d) dateien.push(d);
        }
        const id = `moodle-${a.id}`;
        const hinweis = htmlToText(a.intro);
        auto.push({
          id,
          kurs: kurs.kuerzel,
          titel: a.name,
          abgabe: iso(a.duedate),
          dateien,
          hinweis: hinweis.length > 200 ? hinweis.slice(0, 197) + '…' : hinweis,
          link: `${config.moodleUrl}/mod/assign/view.php?id=${a.cmid}`,
        });
        if (!alteIds.has(id)) summary.neueAufgaben.push({ kurs: kurs.kuerzel, titel: a.name });
      }
    }
    ha.aufgaben = [...ha.aufgaben.filter((a) => !a.id.startsWith('moodle-')), ...auto];
    delete ha._hinweis;
  } catch (e) {
    summary.fehler.push(`Hausaufgaben: ${e.message}`);
  }
  ha.aktualisiert = new Date().toISOString();
  writeJson(haPath, ha);

  // 3. Ankündigungen (Nachrichtenforen)
  const nPath = join(pub, 'data', 'nachrichten.json');
  const nachrichten = readJson(nPath, { nachrichten: [] });
  const bekannt = new Set(nachrichten.nachrichten.map((n) => n.id));
  try {
    const foren = (await moodle.forums(ids)).filter((f) => f.type === 'news');
    for (const forum of foren) {
      const kurs = byId.get(Number(forum.course));
      if (!kurs) continue;
      const { discussions = [] } = await moodle.discussions(forum.id);
      for (const d of discussions) {
        const id = `moodle-${d.discussion ?? d.id}`;
        const anhaenge = [];
        for (const f of d.attachments || []) {
          const x = await speichern(kurs, [pub, 'files', 'cloud', ...kurs.pfad, 'Ankündigungen'], f);
          if (x) anhaenge.push(x);
        }
        const eintrag = {
          id,
          kurs: kurs.kuerzel,
          titel: d.subject || d.name,
          text: htmlToText(d.message).slice(0, 2000),
          datum: iso(d.created || d.timemodified),
          link: `${config.moodleUrl}/mod/forum/discuss.php?d=${d.discussion ?? d.id}`,
          dateien: anhaenge,
        };
        const i = nachrichten.nachrichten.findIndex((n) => n.id === id);
        if (i >= 0) nachrichten.nachrichten[i] = eintrag;
        else {
          nachrichten.nachrichten.push(eintrag);
          if (!bekannt.has(id)) summary.neueNachrichten.push({ kurs: kurs.kuerzel, titel: eintrag.titel });
        }
      }
    }
  } catch (e) {
    summary.fehler.push(`Nachrichten: ${e.message}`);
  }
  nachrichten.nachrichten.sort((a, b) => (b.datum || '').localeCompare(a.datum || ''));
  nachrichten.nachrichten = nachrichten.nachrichten.slice(0, 60);
  nachrichten.aktualisiert = new Date().toISOString();
  writeJson(nPath, nachrichten);

  // 4. Kurse für die Cloud-Kacheln ergänzen
  const kPath = join(pub, 'data', 'kurse.json');
  const kd = readJson(kPath, { kurse: [] });
  for (const k of kurse) {
    if (kd.kurse.some((x) => x.ordner === k.ordner)) continue;
    kd.kurse.push({ kuerzel: k.kuerzel, nr: kd.kurse.length + 1, name: k.name, farbe: k.farbe || FARBEN[kd.kurse.length % FARBEN.length], ordner: k.ordner });
  }
  writeJson(kPath, kd);

  writeJson(statePath, state);
  return summary;
}

// Typen, die auf unserer Domain Code ausführen könnten, werden nie gespeichert
const GESPERRT = ['html', 'htm', 'xhtml', 'shtml', 'svg', 'svgz', 'xml', 'js', 'mjs', 'exe', 'msi', 'bat', 'cmd', 'com', 'scr', 'ps1', 'sh', 'app', 'dmg', 'apk', 'jar'];
// Links auf Moodle-Dateien in HTML (ohne Vorschau-Duplikate, Query entfernt)
export function pluginfileLinks(html = '') {
  const urls = new Set();
  for (const m of (html || '').matchAll(/https?:\/\/[^"'\s<>]+?\/(?:webservice\/)?pluginfile\.php\/[^"'\s<>?#]+/g)) urls.add(m[0].replace(/&amp;/g, '&'));
  return [...urls].filter((u) => !/\/(index\.html?)$/i.test(u));
}
const VIDEO = /\.(mp4|m4v|mov|webm|mkv|avi|wmv)$/i;
const YT = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^"'\s<>]*?&(?:amp;)?)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/g;
export const youtubeIds = (text = '') => [...text.matchAll(YT)].map((x) => x[1]);
export const youtubeId = (url = '') => youtubeIds(url)[0] || null;

export const playlistId = (url = '') => (/youtube\.com\/.*[?&]list=([A-Za-z0-9_-]{10,64})/.exec(url) || [])[1] || null;

// Videos einer öffentlichen Playlist aus der Playlist-Seite lesen (ohne API-Key). Fehler → leere Liste.
export function playlistAusHtml(html = '') {
  const videos = [];
  const gesehen = new Set();
  for (const m of html.matchAll(/"playlistVideoRenderer":\{"videoId":"([A-Za-z0-9_-]{11})"/g)) {
    if (gesehen.has(m[1])) continue;
    gesehen.add(m[1]);
    const rest = html.slice(m.index, m.index + 4000);
    const t = /"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/.exec(rest) || /"title":\{"simpleText":"((?:[^"\\]|\\.)*)"/.exec(rest);
    let titel = `Video ${videos.length + 1}`;
    try { if (t) titel = JSON.parse(`"${t[1]}"`); } catch {}
    videos.push({ id: m[1], titel });
  }
  if (videos.length) return videos;
  // Neueres Seitenformat: lockupViewModel mit contentId (nur Video-Einträge)
  const teile = html.split('"lockupViewModel":{').slice(1);
  for (const t of teile) {
    const id = /"contentId":"([A-Za-z0-9_-]{11})"/.exec(t)?.[1];
    if (!id || gesehen.has(id) || !/LOCKUP_CONTENT_TYPE_VIDEO/.test(t.slice(0, 6000))) continue;
    gesehen.add(id);
    const m = /"title":\{"content":"((?:[^"\\]|\\.)*)"/.exec(t);
    let titel = `Video ${videos.length + 1}`;
    try { if (m) titel = JSON.parse(`"${m[1]}"`); } catch {}
    videos.push({ id, titel });
  }
  return videos;
}

async function youtubePlaylist(id, log = console.log) {
  const kopf = { 'accept-language': 'de-DE,de;q=0.9', cookie: 'CONSENT=YES+1; SOCS=CAI', 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' };
  try {
    const r = await fetch(`https://www.youtube.com/playlist?list=${id}&hl=de`, { headers: kopf, signal: AbortSignal.timeout(15000) });
    const html = await r.text();
    const videos = playlistAusHtml(html);
    if (videos.length) {
      log(`  Playlist-Seite: ${videos.length} Videos, z. B. ${videos.slice(0, 3).map((v) => `"${v.titel}"`).join(', ')}`);
      return videos;
    }
    const zahl = (re) => (html.match(re) || []).length;
    log(`  Playlist-Seite: HTTP ${r.status}, ${html.length} Zeichen, Titel "${/<title>([^<]*)/.exec(html)?.[1] || '?'}", videoId×${zahl(/"videoId":"/g)}, lockup×${zahl(/lockupViewModel/g)}, alerts: ${/"alertRenderer".{0,400}?"text":"([^"]{0,150})/.exec(html)?.[1] || /"alerts".{0,400}?"(?:simpleText|text)":"([^"]{0,150})/.exec(html)?.[1] || '-'}`);
  } catch (e) {
    log(`  Playlist-Seite: ${e.message}`);
  }
  // Ersatz: RSS-Feed der Playlist (liefert die letzten 15 Videos)
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`, { headers: kopf, signal: AbortSignal.timeout(15000) });
    const xml = await r.text();
    const videos = [...xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>/g)]
      .map((m) => ({ id: m[1], titel: m[2].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>') }));
    if (!videos.length) log(`  Playlist-Feed: HTTP ${r.status}, ${xml.length} Zeichen, <entry>×${(xml.match(/<entry>/g) || []).length}, Titel "${/<title>([^<]*)/.exec(xml)?.[1] || '?'}"`);
    return videos.reverse(); // Feed ist neueste zuerst
  } catch (e) {
    log(`  Playlist-Feed: ${e.message}`);
    return [];
  }
}

// Titel über oEmbed holen (ohne API-Key); bei Fehler bleibt der Moodle-Name
async function youtubeTitel(url) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(8000) });
    return r.ok ? (await r.json()).title : null;
  } catch {
    return null;
  }
}

export function nachrichtText(s) {
  const teile = [];
  if (s.neueNachrichten.length) teile.push(...s.neueNachrichten.slice(0, 3).map((n) => `📣 ${n.kurs}: ${n.titel}`));
  if (s.neueAufgaben.length) teile.push(...s.neueAufgaben.slice(0, 3).map((a) => `📝 ${a.kurs}: ${a.titel}`));
  const dateien = s.neueDateien.filter((d) => !d.aktualisiert);
  if (dateien.length) {
    const kurse = [...new Set(dateien.map((d) => d.kurs))].join(', ');
    teile.push(`📄 ${dateien.length} neue Datei${dateien.length > 1 ? 'en' : ''} (${kurse})`);
  }
  if (!teile.length) return null;
  const titel = s.neueNachrichten.length ? 'Neue Ankündigung' : s.neueAufgaben.length ? 'Neue Hausaufgabe' : 'Neu in der Mawi Cloud';
  const kurse = [...new Set([...s.neueNachrichten, ...s.neueAufgaben, ...dateien].map((x) => x.kurs))];
  return { titel, text: teile.join('\n'), url: s.neueNachrichten.length ? '/#nachrichten' : s.neueAufgaben.length ? '/#hausaufgaben' : '/#cloud', kurse };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const config = readJson(join(root, 'sync.config.json'), {});
  const token = process.env.MOODLE_TOKEN;
  if (!token) {
    console.error('MOODLE_TOKEN fehlt (GitHub → Settings → Secrets and variables → Actions).');
    // Beim geplanten Abgleich nur warnen, damit nicht alle 3 Stunden ein Fehler erscheint
    process.exit(process.argv.includes('--kurse') ? 1 : 0);
  }
  const moodle = createMoodle({ url: config.moodleUrl, token });

  if (process.argv.includes('--kurse')) {
    let info;
    try {
      info = await moodle.siteInfo();
    } catch (e) {
      console.error(`\n❌ ${e.message}`);
      console.error('Der Token stimmt nicht. Trag in GitHub den Teil nach "token=" ein (oder den entschlüsselten 32-Zeichen-Token).');
      process.exit(1);
    }
    console.log(`✓ Verbunden mit ${info.sitename} als ${info.fullname}`);
    const liste = await moodle.courses(info.userid);
    console.log('\nDeine Moodle-Kurse – ID in sync.config.json eintragen:\n');
    for (const c of liste) console.log(`  ${String(c.id).padEnd(8)} ${c.fullname}`);
    process.exit(0);
  }

  if (!config.kurse?.length) {
    console.log('Keine Kurse in sync.config.json – nichts zu tun. Tipp: mit --kurse auflisten.');
    process.exit(0);
  }
  const summary = await runSync({ moodle, root, config });
  console.log('\nZusammenfassung:', JSON.stringify(summary, null, 2));
  const push = nachrichtText(summary);
  if (process.env.SUMMARY_FILE) writeFileSync(process.env.SUMMARY_FILE, JSON.stringify(push ?? {}));
  if (summary.fehler.length) console.error('Fehler:\n' + summary.fehler.join('\n'));
}
