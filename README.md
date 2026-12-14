# Mawi Hub

Eine Lern- und Organisations-Plattform für einen Jahrgang Materialwissenschaft an der TU Darmstadt. Ich habe sie als Student gebaut, in enger Zusammenarbeit mit Claude (Claude Code). Im Einsatz ist sie für rund 20 Kommiliton:innen, hinter Login.

> **Öffentliche Code-Ausgabe.** Dieses Repo enthält nur den Code. Kursmaterialien (Folien, Skripte, Altklausuren), Moodle-Nachrichten, Gruppenlisten und echte Namen sind entfernt; die Namen in `lib/belegung.js` und in den Tests sind erfunden. Die echte Seite und ihre Daten liegen in einem privaten Repo.

## Was drin steckt

- **Startseite mit 3D-Werkstoff-Rad** (three.js): Turbofan-Schnittmodell, Wafer, Meißner-Schwebeversuch, Hitzeschutzkacheln, Lasersintern, Faserverbunde, Titan/Stahl – prozedural modelliert, mit adaptiver Auflösung.
- **Saisonales Extra:** Weihnachtsbaum zum Schmücken per Drag & Drop aus Kartons (Pendel-Physik), Schnee-Engine mit Höhenfeld und Schüttwinkel, Kehren mit Besen oder Maus.
- **Cloud** mit Kursdateien aus Moodle und Google Drive, automatisch synchronisiert (GitHub Actions).
- **Lernen:** Karteikarten mit Wiederholung, Übungen, 21 interaktive Simulationen (Mohrscher Spannungskreis, Versetzungen, Diffusion, Kröger-Vink …).
- **Planung:** Stundenplan, Klausurplaner, Hausaufgaben mit Fristen, TUCaN-Fristen, Kalender-Abo (.ics), Push-Benachrichtigungen.
- **Räume:** Campus-Karte mit Gebäuden (OpenStreetMap) und Raumbelegung.
- **Zugang:** Login-Keys pro Person, signierte Sessions, Kurssichtbarkeit pro Konto (Vercel Middleware).

Technik: Vanilla JS (ES-Module, kein Build), three.js, Vercel Functions + Middleware, Upstash Redis, GitHub Actions; `npm test` mit Node-Testrunner (93 Tests).

## Lokal starten

```bash
npm install
ACCESS_KEYS='demo:test' PORT=3130 node scripts/dev-server.mjs
# → http://localhost:3130, Passwort „test“
```

---

## Aufbau

```
├── middleware.js          Login-Schutz für jede Anfrage (Vercel Routing Middleware)
├── lib/                   Login-Key- und Session-Logik
├── api/calendar.js        Kalender-Abo (.ics) für Google/Apple/Outlook
├── api/news.js            News-Feed (Phys.org, ScienceDaily, Nature Materials), 30 min gecacht
├── public/                alles, was ausgeliefert wird
│   ├── index.html, login.html, css/, js/
│   ├── data/*.json        Termine, Kurse, Hausaufgaben, TUCaN, Events (von Hand bzw. in Sessions gepflegt)
│   └── files/
│       ├── cloud/<Kurs>/<Ordner>/datei.pdf      → erscheint automatisch in der Cloud
│       └── hausaufgaben/<Kurs>/blatt.pdf         → in data/hausaufgaben.json verlinken
├── scripts/build-index.mjs  erzeugt data/cloud.json (läuft bei jedem Deploy)
├── scripts/dev-server.mjs   lokaler Testserver
└── test/                  Tests (npm test)
```

Dateien, deren Name auf `_ueberarbeitet.pdf` endet, bekommen in der Cloud das Abzeichen „✦ überarbeitet“ (für von Claude Cowork aufbereitete Versionen).

## Hosting: Vercel (einmalig einrichten)

Live: `https://science-mawi.vercel.app` – Vercel-Projekt `science-mawi`, verbunden mit diesem Repo (**Mawi-hub**, Root Directory leer).

1. Auf [vercel.com](https://vercel.com) einloggen (mit dem Account, der schon mit GitHub verbunden ist).
2. **Add New → Project** → Repository **EddiWiderE/Mawi-hub** → **Import**.
3. **Project Name:** `mawi-hub` · **Framework Preset:** `Other` · Root Directory bleibt `./`.
   Build-Einstellungen nicht ändern, die kommen aus `vercel.json`.
4. **Environment Variables** eintragen:

   | Name | Wert |
   |---|---|
   | `ACCESS_KEYS` | `eddi:KEY1,nora:KEY2,…` – ein Key pro Person, mit Komma getrennt |
   | `SESSION_SECRET` | langer Zufallswert |
   | `CALENDAR_TOKEN` | Zufallswert für den Kalender-Abo-Link |

   Zufallswerte am Mac im Terminal erzeugen: `openssl rand -base64 24`
   (oder: `node scripts/new-key.mjs eddi nora tom`).
5. **Deploy**. Die Seite ist danach unter `https://mawi-hub.vercel.app` (oder ähnlich) erreichbar.

Wichtig: Vercel baut den Branch `main`. Im kostenlosen Hobby-Plan baut Vercel bei privaten Repos nur Commits, deren Autor der Projektbesitzer ist – deshalb laufen alle Commits (auch die vom Moodle-Sync) unter `EddiWiderE`.

 Die Änderungen müssen also erst nach `main` gemergt sein.

### Keys verwalten

- **Neue Person:** Eintrag zu `ACCESS_KEYS` hinzufügen → *Redeploy*.
- **Key sperren / rotieren:** Eintrag entfernen oder ändern → *Redeploy*. Wer mit dem alten Key eingeloggt war, wird automatisch ausgeloggt.
- **Alle ausloggen:** `SESSION_SECRET` ändern → *Redeploy*.
- Sessions laufen nach 30 Tagen ab.

## Automatischer Moodle-Abruf (GitHub Actions)

Alle 3 Stunden (ca. 7–22 Uhr) holt `.github/workflows/moodle-sync.yml` aus den Kursen in `sync.config.json`:
neue Dateien → Cloud, Aufgaben mit Abgabetermin → Hausaufgaben, Ankündigungen → Nachrichten. Danach Commit → Vercel deployt → Push-Mitteilung.

Einrichtung:
1. **Moodle-Token holen:** moodle.tu-darmstadt.de → Profil → *Einstellungen* → *Sicherheitsschlüssel* → Zeile „Moodle mobile web service“ → Schlüssel kopieren.
   Steht dort nichts: einmal in der offiziellen Moodle-App am Handy einloggen, dann erscheint der Schlüssel.
2. **GitHub** → Repo *Mawi-hub* → *Settings → Secrets and variables → Actions*:
   - Tab *Secrets*: `MOODLE_TOKEN` (der Schlüssel), `PUSH_ADMIN_TOKEN` (gleicher Wert wie in Vercel)
   - Tab *Variables*: `SITE_URL` = `https://science-mawi.vercel.app`
3. **Kurse wählen:** *Actions → Moodle-Sync → Run workflow → kurse-auflisten*. Im Log stehen alle Kurse mit ID.
   Gewünschte Kurse in `sync.config.json` eintragen:
   ```json
   "kurse": [
     { "moodleId": 12345, "name": "Physik I", "kuerzel": "Ph" }
   ]
   ```
4. Test: *Run workflow → abgleich*.

Token widerrufen: Moodle → *Sicherheitsschlüssel* → *Zurücksetzen*. Dann neuen Token als Secret eintragen.

## MaWi Cloud aus Google Drive

Der Sync liest **nur** den Drive-Ordner „Uni“ (`sync.config.json → drive.wurzel`). Jeder Unterordner wird eine Kachel im Reiter „MaWi Cloud“ (`public/files/mawicloud/`); lose Dateien direkt in „Uni“ werden ignoriert.
Neue/geänderte Dateien kommen dazu, in Drive gelöschte verschwinden. Google Docs/Slides werden als PDF exportiert.

Einrichtung (einmalig): Google-Dienstkonto mit Drive-API anlegen, JSON-Schlüssel als GitHub-Secret `GDRIVE_SA_KEY`
speichern und den Ordner „Uni“ mit `<dienstkonto>@<projekt>.iam.gserviceaccount.com` teilen (Betrachter).

## Push-Mitteilungen

1. **Vercel** → Projekt → *Storage* → *Create Database* → **Upstash for Redis** → Region Frankfurt, Plan *Free* → mit dem Projekt verbinden (alle Environments).
2. **Vercel** → *Settings → Environment Variables*: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (= Website-URL), `PUSH_ADMIN_TOKEN` → *Redeploy*.
3. **iPhone/iPad (ab iOS 16.4):** Seite in Safari öffnen → *Teilen → Zum Home-Bildschirm* → App öffnen, einloggen → *Mitteilungen aktivieren*.
   Android/Desktop: direkt im Browser auf „Mitteilungen aktivieren“.
4. Test: GitHub *Actions → Moodle-Sync → Run workflow → test-mitteilung*.

Gespeichert wird nur der technische Push-Endpunkt jedes Geräts, keine Namen.

## Inhalte aktualisieren

Ohne automatischen Zugriff auf Moodle/TUCaN – Ablauf siehe [WORKFLOW.md](WORKFLOW.md). Kurz: Dateien in `public/files/…` legen bzw. JSON in `public/data/` anpassen, committen, pushen → Vercel deployt automatisch.

## Lokal testen

```bash
npm test          # Tests
npm run dev       # http://localhost:3000, Login-Key: test
```

## Datenschutz

Es werden keine persönlichen Daten gespeichert: keine Accounts, keine Noten, keine Matrikelnummern, keine Moodle-/TUCaN-Zugangsdaten. Das Repository muss **privat** bleiben, weil die Klausuren darin liegen.
