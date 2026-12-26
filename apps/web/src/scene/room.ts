import { BackSide, BoxGeometry, CanvasTexture, Mesh, MeshStandardMaterial, RepeatWrapping } from 'three';

const ROOM = { width: 18, height: 11.5, depth: 19, centreY: 0.35, centreZ: 4.2 } as const;

/** A plain plastered room. Its only job is to catch the light. */
export function createRoom(): Mesh<BoxGeometry, MeshStandardMaterial> {
  const plaster = plasterTexture();
  const room = new Mesh(
    new BoxGeometry(ROOM.width, ROOM.height, ROOM.depth),
    new MeshStandardMaterial({ color: '#c4b8ad', roughness: 1, bumpMap: plaster, bumpScale: 1.6, side: BackSide }),
  );
  room.position.set(0, ROOM.centreY, ROOM.centreZ);
  room.receiveShadow = true;
  return room;
}

/** Soft trowel marks: a few octaves of smooth noise, drawn once. */
function plasterTexture(size = 256): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not available');
  const image = context.createImageData(size, size);
  const layers = [8, 21, 55].map((cells) => ({ cells, values: Array.from({ length: cells * cells }, Math.random) }));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = layers.reduce((sum, layer, i) => sum + smoothNoise(layer, x / size, y / size) * [0.5, 0.3, 0.2][i]!, 0);
      const offset = (y * size + x) * 4;
      image.data[offset] = image.data[offset + 1] = image.data[offset + 2] = value * 255;
      image.data[offset + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(3, 2);
  return texture;
}

function smoothNoise({ cells, values }: { cells: number; values: number[] }, u: number, v: number): number {
  const x = u * cells;
  const y = v * cells;
  const [x0, y0] = [Math.floor(x), Math.floor(y)];
  const ease = (t: number) => t * t * (3 - 2 * t);
  const [fx, fy] = [ease(x - x0), ease(y - y0)];
  const value = (column: number, row: number) => values[(row % cells) * cells + (column % cells)] ?? 0;
  const top = value(x0, y0) * (1 - fx) + value(x0 + 1, y0) * fx;
  const bottom = value(x0, y0 + 1) * (1 - fx) + value(x0 + 1, y0 + 1) * fx;
  return top * (1 - fy) + bottom * fy;
}
