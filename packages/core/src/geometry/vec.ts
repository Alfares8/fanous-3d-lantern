/** Minimal 2D vector helpers. Points are plain tuples so they serialise and compare cheaply. */
export type Point = readonly [x: number, y: number];
export type Polygon = readonly Point[];

export const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
export const scale = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
export const midpoint = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const polar = (radius: number, angle: number): Point => [radius * Math.cos(angle), radius * Math.sin(angle)];
export const angleOf = (a: Point): number => Math.atan2(a[1], a[0]);

/** Array access that wraps around, for walking closed polygons. */
export const at = <T>(items: readonly T[], index: number): T => {
  const item = items[((index % items.length) + items.length) % items.length];
  if (item === undefined) throw new RangeError('Cannot index an empty list');
  return item;
};

/** Signed area: positive when the polygon runs counter-clockwise. */
export const signedArea = (polygon: Polygon): number =>
  polygon.reduce((sum, p, i) => {
    const next = at(polygon, i + 1);
    return sum + p[0] * next[1] - next[0] * p[1];
  }, 0) / 2;

export const counterClockwise = (polygon: Polygon): Polygon =>
  signedArea(polygon) < 0 ? [...polygon].reverse() : polygon;

/**
 * Moves every edge inwards by `distance` and re-intersects neighbours (mitred offset).
 * Returns null when the polygon is too small to survive, instead of an inside-out shape.
 */
export function inset(polygon: Polygon, distance: number): Polygon | null {
  const source = counterClockwise(polygon);
  const result = source.map((current, i): Point => {
    const previous = at(source, i - 1);
    const next = at(source, i + 1);
    const inNormal = unitLeft(sub(current, previous));
    const outNormal = unitLeft(sub(next, current));
    const cosine = inNormal[0] * outNormal[0] + inNormal[1] * outNormal[1];
    const factor = distance / Math.max(1 + cosine, 1e-6);
    return add(current, scale(add(inNormal, outNormal), factor));
  });
  const keepsDirection = result.every((point, i) => {
    const before = sub(at(source, i + 1), at(source, i));
    const after = sub(at(result, i + 1), point);
    return before[0] * after[0] + before[1] * after[1] > 0;
  });
  return keepsDirection && signedArea(result) > 0 ? result : null;
}

const unitLeft = (v: Point): Point => {
  const length = Math.hypot(v[0], v[1]) || 1;
  return [-v[1] / length, v[0] / length];
};
