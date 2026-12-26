# Fanous

[English](README.md) | [العربية](README.ar.md)

[![Messinglaterne mit achtzackigem Sternmuster, ihr Licht fällt auf die Wände](docs/fanous.jpg)](https://alfares8.github.io/fanous-3d-lantern/?lang=de)

**Ausprobieren: <https://alfares8.github.io/fanous-3d-lantern/?lang=de>**

Ein Produktkonfigurator für durchbrochene Metalllaternen. Kunden wählen Form, Muster, Metall, Glas und Höhe, sehen die Laterne in 3D mit ihrem Licht an den Wänden und bekommen sofort einen Preis. Die Werkstatt bekommt die Schnittdatei für den Laser.

Das Sternmuster ist berechnet, nicht gezeichnet. Dieselben Linien ergeben das 3D-Modell, den Preis (Meter Laserschnitt) und die SVG-Schnittdatei. Deshalb passen alle drei immer zusammen.

## Aufbau

| Ordner | Aufgabe | Werkzeuge |
| --- | --- | --- |
| `packages/core` | Geometrie, Maße, Preis | TypeScript, Zod |
| `apps/web` | Die Seite für Kunden | React, TypeScript, Tailwind CSS, Three.js, GSAP, Framer Motion |
| `apps/api` | Preise, Bestellungen, Schnittdateien | Node.js, Express, SQLite |

## Starten

Voraussetzung ist Node.js ab Version 22.13.

```bash
npm install
npm run dev:api
```

In einem zweiten Terminal:

```bash
VITE_API_URL=http://localhost:4000 npm run dev:web
```

Ohne `VITE_API_URL` läuft die Seite als Demo und sendet nichts. Tests startet `npm test`.

## Warum so gebaut

- **Den Preis berechnet der Server.** Der Browser zeigt ihn mit demselben Code an, aber eine Bestellung mit eigenem Preis wird abgelehnt.
- **Zwölf Sprachen, je eine Datei.** `apps/web/src/i18n/en.ts` kopieren, übersetzen, in `index.ts` eintragen. Fehlt ein Text, bricht der Build ab.
- **Preise sind ganze Cent.** So entstehen beim Addieren keine Rundungsfehler.
- **Der Entwurf steckt in der Adresse.** Wer den Link kopiert, kopiert die Laterne.
- **Three.js lädt nach dem Formular.** Die Seite ist benutzbar, bevor die 3D-Ansicht fertig ist, und auch ohne WebGL.

## Grenzen

- Die veröffentlichte Seite ist eine Demo, Bestellungen werden nur im Browser simuliert. Die API läuft auf dem eigenen Rechner oder bei jedem Node.js-Hoster.
- Material- und Arbeitspreise sind Annahmen.
- Die übrigen neun Übersetzungen sollte ein Muttersprachler lesen, bevor ein echter Shop sie nutzt.
- Die Schnittdateien wurden nicht auf einem echten Laser getestet.

Gebaut mit Hilfe von Claude (KI).
