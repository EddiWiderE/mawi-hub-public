# Inhalte pflegen: Moodle, TUCaN, Cloud

Moodle läuft automatisch über einen Moodle-Token (alle 3 Stunden, siehe Stufe 2). Dein TU-Passwort wird nirgends gespeichert, für TUCaN gibt es keinen automatischen Login. Inhalte kommen so in den Mawi Hub:

## Stufe 1: gemeinsame Session mit Claude

1. Du lädst die neuen Dateien aus Moodle herunter (Übungsblätter, Skripte, Altklausuren). Bei TUCaN kopierst du die allgemeinen Infos (Termine, Fristen, Raumänderungen) als Text oder Screenshot.
2. In einer Claude-Session (Claude Code oder Cowork) gibst du das an Claude:
   - Claude überarbeitet die PDFs, falls gewünscht, und speichert sie als `…_ueberarbeitet.pdf`.
   - Claude legt die Dateien unter `public/files/cloud/<Kurs>/<Ordner>/` bzw. `public/files/hausaufgaben/<Kurs>/` ab.
   - Claude aktualisiert `public/data/hausaufgaben.json`, `termine.json`, `tucan.json` und `events.json`.
3. Claude committet und pusht. Vercel deployt automatisch, die Seite ist nach etwa 1 Minute aktuell.

Was nicht hinein darf: Noten, Matrikelnummern, Namen anderer Leute aus Moodle-Foren, private Nachrichten.

## Stufe 2 (aktiv): Moodle automatisch

Der Moodle-Abruf läuft alle 3 Stunden über GitHub Actions mit einem Moodle-Token (siehe README). Kein TU-Passwort gespeichert.

## Stufe 3 (optional): halbautomatisch auf deinem MacBook

Idee: Ein lokales Skript auf deinem Mac (Claude Code lokal oder ein Playwright-Skript) nutzt deine **bereits eingeloggte** Browser-Sitzung, wenn du sowieso am Mac arbeitest:

- Du startest den Abruf selbst und bestätigst ihn (z. B. „Moodle-Sync starten?“). Kein Server und keine gespeicherten Passwörter in der Cloud.
- Das Skript lädt neue Dateien aus deinen Moodle-Kursen und die öffentlichen TUCaN-Termine herunter und legt einen Commit an.
- Du prüfst den Diff und gibst den Push frei.

Das bauen wir in einer **lokalen** Claude-Code-Session auf deinem Mac, weil nur dort dein Browser und deine Logins verfügbar sind.

## Dateigrößen

Einzelne Dateien sollten unter 50 MB liegen; GitHub erlaubt maximal 100 MB pro Datei. Wenn die Cloud sehr groß wird (mehrere GB), ziehen wir die PDFs in Vercel Blob oder Cloudflare R2 um. Die Website bleibt dabei gleich.
