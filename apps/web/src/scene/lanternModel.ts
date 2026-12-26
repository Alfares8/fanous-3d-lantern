import type { Lantern, Panel, Sides } from '@fanous/core';
import {
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  Path,
  Shape,
  SphereGeometry,
  SplineCurve,
  TorusGeometry,
  Vector2,
  type Material,
} from 'three';
import type { LanternMaterials } from './materials.ts';

/** Scene units per millimetre: the medium lantern is five units tall. */
export const UNIT = 0.01;
const SHEET_THICKNESS = 0.035;

/** Builds the lantern around the origin: the flame sits at (0, 0, 0). */
export function createLanternModel(lantern: Lantern, sides: Sides, materials: LanternMaterials): Group {
  const model = new Group();
  const half = (lantern.panel.height * UNIT) / 2;
  const radius = lantern.radius * UNIT;

  model.add(createWalls(lantern, sides, materials));
  model.add(createPosts(radius, half, sides, materials.metal));

  const roof = part(foldedGeometry(roofProfile(radius, lantern.roofHeight * UNIT), sides), materials.metal);
  roof.position.y = half;
  const base = part(foldedGeometry(baseProfile(radius, lantern.baseHeight * UNIT), sides), materials.metal);
  base.position.y = -half;
  model.add(roof, base, createTop(half, lantern.roofHeight * UNIT, materials.metal));
  return model;
}

function part(geometry: BufferGeometry, material: Material): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  return mesh;
}

function createWalls(lantern: Lantern, sides: Sides, materials: LanternMaterials): Group {
  const walls = new Group();
  const sheet = panelGeometry(lantern.panel);
  for (let i = 0; i < sides; i++) {
    const angle = ((i + 0.5) / sides) * Math.PI * 2;
    const wall = part(sheet, materials.metal);
    const distance = lantern.apothem * UNIT;
    wall.position.set(Math.sin(angle) * distance, 0, Math.cos(angle) * distance);
    wall.rotation.y = angle;
    walls.add(wall);
  }
  const inner = lantern.radius * UNIT * 0.95;
  const pane = new Mesh(new CylinderGeometry(inner, inner, lantern.panel.height * UNIT * 0.98, sides, 1, true), materials.glass);
  pane.renderOrder = 1;
  walls.add(pane);
  return walls;
}

/** The very same outline that the cutting file contains, given a little thickness. */
function panelGeometry(panel: Panel): BufferGeometry {
  const w = (panel.width * UNIT) / 2;
  const h = (panel.height * UNIT) / 2;
  const sheet = new Shape([new Vector2(-w, -h), new Vector2(w, -h), new Vector2(w, h), new Vector2(-w, h)]);
  sheet.holes.push(...panel.holes.map((hole) => new Path(hole.map(([x, y]) => new Vector2(x * UNIT, y * UNIT)))));
  const geometry = new ExtrudeGeometry(sheet, { depth: SHEET_THICKNESS, bevelEnabled: false });
  return geometry.translate(0, 0, -SHEET_THICKNESS / 2);
}

function createPosts(radius: number, half: number, sides: Sides, material: Material): Group {
  const posts = new Group();
  const rod = new CylinderGeometry(0.045, 0.045, half * 2, 10);
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2;
    const post = part(rod, material);
    post.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
    posts.add(post);
  }
  return posts;
}

/**
 * Like a lathe with few segments, but shaded as folded sheet metal: every side is smooth
 * from bottom to top and meets its neighbour in a crisp edge.
 */
function foldedGeometry(outline: readonly Vector2[], sides: Sides): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const slope = Math.cos(Math.PI / sides);
  for (let side = 0; side < sides; side++) {
    const [from, middle, to] = [side, side + 0.5, side + 1].map((step) => (step / sides) * Math.PI * 2) as [number, number, number];
    const first = positions.length / 3;
    outline.forEach((point, i) => {
      const before = outline[Math.max(i - 1, 0)] ?? point;
      const after = outline[Math.min(i + 1, outline.length - 1)] ?? point;
      const outwards = after.y - before.y;
      const upwards = (before.x - after.x) * slope;
      const length = Math.hypot(outwards, upwards) || 1;
      for (const angle of [from, to]) {
        positions.push(Math.sin(angle) * point.x, point.y, Math.cos(angle) * point.x);
        normals.push((Math.sin(middle) * outwards) / length, upwards / length, (Math.cos(middle) * outwards) / length);
      }
      if (i === 0) return;
      const row = first + i * 2;
      indices.push(row - 2, row - 1, row, row, row - 1, row + 1);
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

type Fractions = readonly (readonly [radius: number, height: number])[];

const toOutline = (points: Fractions, radius: number, height: number): Vector2[] =>
  points.map(([r, y]) => new Vector2(r * radius, y * height));

/** A flat eave, then an onion curve up to the neck. Fractions of radius and roof height. */
function roofProfile(radius: number, height: number): Vector2[] {
  const eave = toOutline([[0.86, 0], [1.2, 0], [1.2, 0.03], [1.06, 0.055]], radius, height);
  const curve = new SplineCurve(
    toOutline([[1.02, 0.07], [1.05, 0.15], [1.02, 0.25], [0.88, 0.36], [0.62, 0.46], [0.36, 0.54], [0.2, 0.63], [0.12, 0.74]], radius, height),
  );
  return [...eave, ...curve.getPoints(36), new Vector2(0, height * 0.74)];
}

const baseProfile = (radius: number, height: number): Vector2[] =>
  toOutline(
    [[0, -0.42], [0.66, -0.42], [0.78, -0.6], [0.88, -1], [0.98, -1], [0.98, -0.9], [0.93, -0.6], [0.95, -0.36], [1.18, -0.2], [1.18, 0], [0.86, 0]],
    radius,
    height,
  );

/** Ball, hanging ring and a chain that leaves the picture at the top. */
function createTop(half: number, roofHeight: number, material: Material): Group {
  const top = new Group();
  const neck = half + roofHeight * 0.74;
  const ball = part(new SphereGeometry(roofHeight * 0.055, 24, 16), material);
  ball.position.y = neck + roofHeight * 0.03;
  const ring = part(new TorusGeometry(roofHeight * 0.075, roofHeight * 0.014, 12, 40), material);
  ring.position.y = half + roofHeight * 0.91;
  top.add(ball, ring);

  const link = new TorusGeometry(0.085, 0.018, 8, 20);
  for (let i = 0; i < 46; i++) {
    const mesh = part(link, material);
    mesh.position.y = half + roofHeight + 0.06 + i * 0.13;
    mesh.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
    mesh.scale.y = 1.25;
    mesh.castShadow = false;
    top.add(mesh);
  }
  return top;
}

/** Frees the GPU memory of everything below `root`. Materials are shared and stay. */
export function disposeGeometries(root: Group): void {
  root.traverse((object) => {
    if (object instanceof Mesh) (object.geometry as BufferGeometry).dispose();
  });
}
