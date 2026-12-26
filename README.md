# Fanous

[العربية](README.ar.md) | [Deutsch](README.de.md)

[![A brass lantern with an eight-pointed star pattern, its light falling on the walls](docs/fanous.jpg)](https://alfares8.github.io/fanous-3d-lantern/)

**Try it: <https://alfares8.github.io/fanous-3d-lantern/>**

A product configurator for pierced metal lanterns. Customers choose the shape, pattern, metal, glass and height, see the lantern in 3D with its light on the walls, and get a price straight away. The workshop gets a cutting file for the laser.

The star pattern is calculated, not drawn. One outline is used three times: for the 3D model, for the price (metres of laser cut) and for the SVG cutting file. That is why they always agree.

## What is where

| Folder | Job | Tools |
| --- | --- | --- |
| `packages/core` | Pattern geometry, measurements, price | TypeScript, Zod |
| `apps/web` | The page customers see | React, TypeScript, Tailwind CSS, Three.js, GSAP, Framer Motion |
| `apps/api` | Prices, orders, cutting files | Node.js, Express, SQLite |

## Run it

You need Node.js 22.13 or newer.

```bash
npm install
npm run dev:api
```

In a second terminal:

```bash
VITE_API_URL=http://localhost:4000 npm run dev:web
```

Without `VITE_API_URL` the page runs as a demo and sends nothing.

```bash
npm test
npm run typecheck
npm run build
```

## Decisions worth knowing

- **The server works out the price.** The browser shows one as well, from the same code, but an order that contains its own price is refused.
- **Twelve languages, one file each.** Copy `apps/web/src/i18n/en.ts`, translate it, add one line to `index.ts`. A missing text fails the build.
- **Prices are whole cents.** Sums never pick up floating point errors.
- **The design lives in the address.** Copy the link and you have copied the lantern.
- **Three.js loads after the form.** The page can be used before the 3D view is ready, and without WebGL.
- **Slow devices get smaller shadow maps.** The first 60 frames decide.
- **`prefers-reduced-motion` is respected.** The lantern stands still and changes happen at once.

## API

| Request | Answer |
| --- | --- |
| `GET /api/catalog` | All options |
| `POST /api/quotes` | Price for one design |
| `GET /api/panel.svg` | Cutting file for one side |
| `POST /api/orders` | Saves an order, at most a few per minute |
| `GET /api/orders/:id` | One order, without personal data |

## Limits

- The live page is a demo. GitHub Pages only serves files, so orders are simulated in the browser. The API runs on your own computer or any Node.js host.
- Material and labour prices are assumptions.
- Only Arabic, English and German have been proofread. A native speaker should read the other languages before a real shop uses them.
- The cutting files have not been tested on a real laser.

Built with the help of Claude (AI).
