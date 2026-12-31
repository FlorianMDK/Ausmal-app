# Ausmal-App

Kleine Web-App zum Ausmalen und freien Malen auf dem iPad. Ohne Framework, ohne Build, ohne Server. Bilder bleiben auf dem Gerät.

- `motive.js` zeichnet die zwölf Motive
- `zahlenbilder.js`, `zahlentiere.js`, `zahlentiere2.js`, `zahlensafari.js`, `zahlensilvester.js` und `zahlenparty.js` zeichnen die Bilder für Malen nach Zahlen, jedes mit eigenen Farben
- `flaechen.js` findet die geschlossenen Flächen einer Zeichnung
- `eimer.js` füllt beim freien Malen geschlossene Flächen
- `speicher.js` legt angefangene Bilder auf dem Gerät ab (IndexedDB)
- `app.js` enthält Startseite, Ausmalen, freies Malen und Werkzeuge
- `sw.js` sorgt dafür, dass die App ohne Internet startet

Neues Motiv: in `motive.js` einen Eintrag in `MOTIVE` ergänzen. Alle Formen müssen geschlossen sein.

Lokal starten: `npx http-server .` und die angezeigte Adresse öffnen.
