import clipping, { type Polygon as ClipPolygon } from 'polygon-clipping';
import { PATTERNS, type PatternId, type Sides } from '../catalog.ts';
import { starPattern } from './star-pattern.ts';
import { coverRectangle, scaleTile, TILINGS } from './tilings.ts';
import { at, inset, signedArea, type Point, type Polygon } from './vec.ts';

/** A flat metal sheet with openings. Millimetres, centred on the origin. */
export interface Panel {
  readonly width: number;
  readonly height: number;
  readonly holes: readonly Polygon[];
}

/** Slivers smaller than this cannot be cut cleanly and are left as metal. */
const MIN_HOLE_AREA_MM2 = 10;
const BORDER_RATIO = 0.085;

/**
 * Builds one side of the lantern. The pattern decides the final height: it is rounded to
 * whole repeats, so stars are only ever cut along their own mirror lines.
 */
export function buildPanel(pattern: PatternId, sides: Sides, width: number, targetHeight: number): Panel {
  const spec = PATTERNS[pattern];
  const tiling = TILINGS[spec.tiling];
  const border = width * BORDER_RATIO;
  const openWidth = width - border * 2;
  const unit = openWidth / (tiling.cell[0] * spec.columns[sides]);
  const rowHeight = tiling.cell[1] * unit;
  const rows = Math.max(1, Math.round((targetHeight - border * 2) / rowHeight));
  const openHeight = rows * rowHeight;

  const tiles = coverRectangle(tiling, openWidth / unit, openHeight / unit).map((tile) => scaleTile(tile, unit));
  const frame = rectangle(openWidth, openHeight);
  const holes = starPattern(tiles, (spec.contactAngle * Math.PI) / 180)
    .map((region) => inset(region, (unit * spec.strap) / 2))
    .filter((region) => region !== null)
    .flatMap((region) => clip(region, frame))
    .filter((region) => Math.abs(signedArea(region)) > MIN_HOLE_AREA_MM2);

  return { width, height: openHeight + border * 2, holes };
}

/** Total length the laser travels: every opening plus the outer edge. Millimetres. */
export const cutLength = (panel: Panel): number =>
  panel.holes.reduce((sum, hole) => sum + perimeter(hole), 2 * (panel.width + panel.height));

/** Share of the sheet that is open, between 0 and 1. */
export const openness = (panel: Panel): number =>
  panel.holes.reduce((sum, hole) => sum + Math.abs(signedArea(hole)), 0) / (panel.width * panel.height);

const perimeter = (polygon: Polygon): number =>
  polygon.reduce((sum, p, i) => {
    const next = at(polygon, i + 1);
    return sum + Math.hypot(next[0] - p[0], next[1] - p[1]);
  }, 0);

const rectangle = (width: number, height: number): Polygon => [
  [-width / 2, -height / 2],
  [width / 2, -height / 2],
  [width / 2, height / 2],
  [-width / 2, height / 2],
];

function clip(hole: Polygon, frame: Polygon): Polygon[] {
  const toRing = (polygon: Polygon): ClipPolygon => [polygon.map(([x, y]) => [x, y])];
  return clipping
    .intersection(toRing(hole), toRing(frame))
    .map(([outer]) => (outer ?? []).slice(0, -1).map(([x, y]): Point => [x, y]));
}
