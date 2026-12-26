import { add, angleOf, at, counterClockwise, midpoint, scale, sub, type Point, type Polygon } from './vec.ts';

/**
 * "Polygons in contact" (E. H. Hankin, 1925): from the middle of every tile edge two rays
 * enter the tile at the same contact angle and stop where they meet the neighbouring ray.
 * The regions between the rays are the openings of the pattern:
 *   - one star inside each tile
 *   - one rosette petal cluster around each corner where tiles meet
 */
export function starPattern(tiles: readonly Polygon[], contactAngle: number): Polygon[] {
  const stars: Polygon[] = [];
  const corners = new Map<string, Corner>();

  for (const raw of tiles) {
    const tile = counterClockwise(raw);
    const star: Point[] = [];
    tile.forEach((vertex, i) => {
      const next = at(tile, i + 1);
      const afterNext = at(tile, i + 2);
      const here = midpoint(vertex, next);
      const there = midpoint(next, afterNext);
      const meet = meetingPoint(here, sub(next, vertex), there, sub(afterNext, next), contactAngle);
      star.push(here, meet);

      const key = keyOf(next);
      const corner = corners.get(key) ?? { vertex: next, wedges: [] };
      corner.wedges.push([here, meet, there]);
      corners.set(key, corner);
    });
    stars.push(star);
  }

  return [...stars, ...[...corners.values()].flatMap((corner) => cornerRegion(corner) ?? [])];
}

interface Corner {
  readonly vertex: Point;
  readonly wedges: (readonly [Point, Point, Point])[];
}

/**
 * Equal corners reach us through different tiles and differ in the last decimals. The odd
 * offset keeps symmetric values such as 0.5 away from the edge between two buckets.
 */
const BUCKET_OFFSET = 0.3183;
const bucket = (value: number): number => Math.round(value * 1e3 + BUCKET_OFFSET);
const keyOf = (p: Point): string => `${bucket(p[0])}:${bucket(p[1])}`;

/** The rays from two neighbouring edge midpoints are mirror images, so they meet once. */
function meetingPoint(from: Point, edge: Point, to: Point, nextEdge: Point, angle: number): Point {
  const forwards = rotate(edge, angle);
  const backwards = rotate(scale(nextEdge, -1), -angle);
  const gap = sub(to, from);
  const determinant = forwards[0] * backwards[1] - forwards[1] * backwards[0];
  if (Math.abs(determinant) < 1e-9) return midpoint(from, to);
  const t = (gap[0] * backwards[1] - gap[1] * backwards[0]) / determinant;
  return add(from, scale(forwards, t));
}

const rotate = ([x, y]: Point, angle: number): Point => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];

/** Joins the wedges around a corner into one closed region; null when the corner is incomplete. */
function cornerRegion({ vertex, wedges }: Corner): [Polygon] | null {
  const byStart = new Map(wedges.map((wedge) => [keyOf(wedge[2]), wedge]));
  const first = wedges[0];
  if (!first) return null;
  const region: Point[] = [];
  let wedge: readonly [Point, Point, Point] | undefined = first;
  for (let i = 0; i < wedges.length; i++) {
    if (!wedge) return null;
    region.push(wedge[2], wedge[1]);
    wedge = byStart.get(keyOf(wedge[0]));
  }
  if (wedge !== first) return null;
  region.sort((a, b) => angleOf(sub(a, vertex)) - angleOf(sub(b, vertex)));
  return [region];
}
