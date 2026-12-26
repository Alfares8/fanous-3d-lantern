# Fanous

[العربية](README.ar.md) | [Deutsch](README.de.md)

[![A brass lantern with an eight-pointed star pattern, its light falling on the walls](docs/fanous.jpg)](https://alfares8.github.io/fanous-3d-lantern/?lang=en)

Live demo: <https://alfares8.github.io/fanous-3d-lantern/?lang=en>

An order page for a workshop that cuts lanterns out of sheet metal. The customer chooses shape, pattern, metal, glass and height, turns the lantern in 3D and sees the light it throws on the walls. The price follows every choice. The workshop downloads an SVG of each side for the laser cutter.

## The pattern

The stars are built the way E. H. Hankin described it in 1925. From the middle of every tile edge two rays enter the tile at the same angle, and each one stops where it meets its neighbour. A larger angle gives sharper stars. The code is in `packages/core/src/geometry/star-pattern.ts`.

The 3D model, the price and the cutting file all read this one outline. If the pattern changes, all three change with it.

## The price

Metal and glass are charged by area, cutting by the metre and assembly by the number of sides, each rounded to whole euros. The browser works the price out itself so that it can answer at once. The server does it again when an order comes in, and refuses orders that bring their own price. The rates in `pricing.ts` are guesses.

## The 3D view

Three.js loads after the form, so people can start choosing before the lantern appears, and the page also works without WebGL. On slow graphics chips the shadows get coarser; the first 60 frames decide that. The address bar always holds the current design, so a link is enough to show somebody a lantern.

## Running it

You need Node.js 22.13 or newer.

```bash
npm install
npm run dev:api
```

And in a second terminal:

```bash
VITE_API_URL=http://localhost:4000 npm run dev:web
```

If `VITE_API_URL` is not set, the page runs as a demo without a server. Tests start with `npm test`.

```
packages/core   pattern, measurements, price
apps/web        the page: React, Tailwind CSS, Three.js, GSAP, Framer Motion
apps/api        Express and SQLite
```

The server answers `GET /api/catalog`, `POST /api/quotes`, `GET /api/panel.svg`, `POST /api/orders` and `GET /api/orders/:id`. The last one leaves out name and city.

## Languages

There are twelve, each in its own file under `apps/web/src/i18n`. For another one, copy `en.ts`, translate it and register it in `index.ts`. TypeScript reports a text that is missing. Arabic, English and German have been proofread, the other nine have not.

## Still open

The live page is served by GitHub Pages, so its order form only pretends to send. Nobody has tried the SVG files on a real laser yet.

Built with the help of Claude (AI).
