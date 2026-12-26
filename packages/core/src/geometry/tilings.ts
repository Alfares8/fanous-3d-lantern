import { add, polar, scale, type Point, type Polygon } from './vec.ts';

/**
 * Edge-to-edge tilings by regular polygons (edge length 1), described by one rectangular
 * cell. They are the hidden scaffold under each pattern: the star pattern is drawn on top
 * and the scaffold itself is never shown.
 */
export interface Tiling {
  /** Size of the repeating rectangle. */
  readonly cell: readonly [width: number, height: number];
  /** Tiles whose centres fall inside one cell. */
  readonly tiles: readonly Polygon[];
}

const TAU = Math.PI * 2;

/** Regular polygon with unit edges and one edge centred on `facing`. */
function regular(sides: number, centre: Point, facing: number): Polygon {
  const radius = 0.5 / Math.sin(Math.PI / sides);
  return Array.from({ length: sides }, (_, i) => add(centre, polar(radius, facing + TAU * ((i + 0.5) / sides))));
}

/** 4.8.8: octagons on a square grid, small squares in the gaps. */
function octagonsAndSquares(): Tiling {
  const step = 1 + Math.SQRT2;
  return {
    cell: [step, step],
    tiles: [regular(8, [0, 0], 0), regular(4, [step / 2, step / 2], Math.PI / 4)],
  };
}

/** 3.12.12: dodecagons that touch, triangles in the gaps. */
function dodecagonsAndTriangles(): Tiling {
  const step = 2 + Math.sqrt(3);
  const height = step * Math.sqrt(3);
  const centres: Point[] = [[0, 0], [step / 2, height / 2]];
  const gap = step / Math.sqrt(3);
  return {
    cell: [step, height],
    tiles: centres.flatMap((c) => [
      regular(12, c, 0),
      regular(3, add(c, polar(gap, Math.PI / 6)), Math.PI / 6 + Math.PI),
      regular(3, add(c, polar(gap, Math.PI / 2)), Math.PI / 2 + Math.PI),
    ]),
  };
}

/** 4.6.12: dodecagons kept apart by squares, hexagons in the gaps. */
function dodecagonsHexagonsSquares(): Tiling {
  const step = 3 + Math.sqrt(3);
  const height = step * Math.sqrt(3);
  const centres: Point[] = [[0, 0], [step / 2, height / 2]];
  const gap = step / Math.sqrt(3);
  return {
    cell: [step, height],
    tiles: centres.flatMap((c) => [
      regular(12, c, 0),
      ...[0, 1, 2].map((k) => regular(4, add(c, polar(step / 2, (k * Math.PI) / 3)), (k * Math.PI) / 3)),
      ...[Math.PI / 6, Math.PI / 2].map((a) => regular(6, add(c, polar(gap, a)), a)),
    ]),
  };
}

export const TILINGS = {
  '4.8.8': octagonsAndSquares(),
  '3.12.12': dodecagonsAndTriangles(),
  '4.6.12': dodecagonsHexagonsSquares(),
} as const satisfies Record<string, Tiling>;

export type TilingId = keyof typeof TILINGS;

/** Repeats the cell until it covers a rectangle centred on the origin, plus one spare ring. */
export function coverRectangle(tiling: Tiling, width: number, height: number): Polygon[] {
  const [cellWidth, cellHeight] = tiling.cell;
  const columns = Math.ceil(width / cellWidth / 2) + 1;
  const rows = Math.ceil(height / cellHeight / 2) + 1;
  const tiles: Polygon[] = [];
  for (let row = -rows; row <= rows; row++) {
    for (let column = -columns; column <= columns; column++) {
      const shift: Point = [column * cellWidth, row * cellHeight];
      for (const tile of tiling.tiles) tiles.push(tile.map((p) => add(p, shift)));
    }
  }
  return tiles;
}

export const scaleTile = (tile: Polygon, k: number): Polygon => tile.map((p) => scale(p, k));
