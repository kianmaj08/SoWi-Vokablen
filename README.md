
# SoWi-Lernsite (ohne Build-Tools)

Moderne, mehrseitige Lern-Website für die SoWi-Klausur. Läuft rein mit **HTML/CSS/JS** (keine Frameworks).

## Struktur
```
/index.html
/styles.css
/script.js
/data/topics.json
/themen/<slug>.html (für jedes Thema)
/README.md
/netlify.toml (optional)
```

## Lokal starten
Doppelklick auf `index.html`. Alle Seiten sind statisch verlinkt.

## Suche
- Startseite: Live-Filter der Karten.
- Detailseiten: Globale Suche durchsucht `topics.json` (client-seitig) und zeigt ein Overlay mit Treffern.

## Dark/Light
Toggle im Header (speichert Einstellung). `prefers-color-scheme` wird berücksichtigt.

## Drucken
Button „Als PDF drucken“ auf jeder Detailseite. Print-Styles blenden Navigation aus und zeigen URLs an.

## Deployment
### GitHub Pages
- Repo erstellen, Dateien hochladen.
- In den Repo-Einstellungen **Pages** aktivieren (Quelle: Branch `main`, Ordner `/`).
- Seite unter `https://<user>.github.io/<repo>/` erreichbar.

### Netlify
- Auf app.netlify.com neues Projekt von Git verknüpfen **oder** ZIP hochladen.
- **Publish directory**: `/` (Root).
- Optional: `netlify.toml` hinzufügen (Caching, Headers).

## Anpassen
- Inhalte in `data/topics.json` bearbeiten.
- Für neue Themen: neuen Block in `topics.json` + entsprechende HTML-Datei unter `/themen/<slug>.html` ergänzen (Struktur wie bei bestehenden Seiten).
