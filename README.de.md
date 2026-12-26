# Fanous

[English](README.md) | [العربية](README.ar.md)

[![Messinglaterne mit achtzackigem Sternmuster, ihr Licht fällt auf die Wände](docs/fanous.jpg)](https://alfares8.github.io/fanous-3d-lantern/?lang=de)

Demo: <https://alfares8.github.io/fanous-3d-lantern/?lang=de>

Eine Bestellseite für eine Werkstatt, die Laternen aus Blech schneidet. Kunden wählen Form, Muster, Metall, Glas und Höhe, drehen die Laterne in 3D und sehen, welches Licht sie an die Wände wirft. Der Preis rechnet bei jeder Auswahl mit. Die Werkstatt lädt für jede Seite eine SVG-Datei für den Laser herunter.

## Das Muster

Die Sterne entstehen so, wie E. H. Hankin es 1925 beschrieben hat. Von der Mitte jeder Kachelkante laufen zwei Strahlen im selben Winkel in die Kachel, und jeder endet dort, wo er auf seinen Nachbarn trifft. Ein größerer Winkel macht die Sterne spitzer. Der Code dazu steht in `packages/core/src/geometry/star-pattern.ts`.

3D-Modell, Preis und Schnittdatei lesen denselben Umriss. Ändert sich das Muster, ändern sich alle drei mit.

## Der Preis

Metall und Glas werden nach Fläche berechnet, der Schnitt nach Metern und die Montage nach der Zahl der Seiten, jeweils auf ganze Euro gerundet. Der Browser rechnet selbst, damit die Antwort sofort da ist. Der Server rechnet bei jeder Bestellung noch einmal und lehnt Bestellungen ab, die einen eigenen Preis mitbringen. Die Sätze in `pricing.ts` sind geschätzt.

## Die 3D-Ansicht

Three.js lädt nach dem Formular. Man kann also schon auswählen, bevor die Laterne erscheint, und ohne WebGL funktioniert die Seite auch. Auf langsamen Grafikchips werden die Schatten gröber, das entscheidet sich in den ersten 60 Bildern. Der aktuelle Entwurf steht immer in der Adresszeile, zum Weitergeben reicht der Link.

## Starten

Voraussetzung ist Node.js ab Version 22.13.

```bash
npm install
npm run dev:api
```

Und in einem zweiten Terminal:

```bash
VITE_API_URL=http://localhost:4000 npm run dev:web
```

Fehlt `VITE_API_URL`, läuft die Seite als Demo ohne Server. Die Tests startet `npm test`.

```
packages/core   Muster, Maße, Preis
apps/web        die Seite: React, Tailwind CSS, Three.js, GSAP, Framer Motion
apps/api        Express und SQLite
```

## Sprachen

Es gibt zwölf, jede in einer eigenen Datei unter `apps/web/src/i18n`. Für eine weitere `en.ts` kopieren, übersetzen und in `index.ts` eintragen. Fehlt ein Text, meldet TypeScript das. Arabisch, Englisch und Deutsch sind Korrektur gelesen, die anderen neun nicht.

## Noch offen

Die veröffentlichte Seite liegt auf GitHub Pages, ihr Bestellformular tut nur so, als würde es senden. Auf einem echten Laser hat die SVG-Dateien noch niemand ausprobiert.

Gebaut mit Hilfe von Claude (KI).
