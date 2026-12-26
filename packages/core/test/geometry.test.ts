import { describe, expect, it } from 'vitest';
import { buildLantern, buildPanel, cutLength, openness, panelToSvg, PATTERN_IDS, SIDES, SIZE_IDS } from '../src/index.ts';
import { inset, signedArea, type Polygon } from '../src/geometry/vec.ts';

const variants = SIDES.flatMap((sides) => PATTERN_IDS.map((pattern) => ({ sides, pattern })));

describe('inset', () => {
  it('shrinks a square on every side', () => {
    const square: Polygon = [[0, 0], [10, 0], [10, 10], [0, 10]];
    expect(signedArea(inset(square, 1) ?? [])).toBeCloseTo(64);
  });

  it('gives up on shapes that would turn inside out', () => {
    const square: Polygon = [[0, 0], [2, 0], [2, 2], [0, 2]];
    expect(inset(square, 1.5)).toBeNull();
  });
});

describe.each(variants)('panel $pattern with $sides sides', ({ sides, pattern }) => {
  const { panel } = buildLantern({ sides, pattern, size: 'medium' });

  it('keeps every opening inside the metal border', () => {
    for (const [x, y] of panel.holes.flat()) {
      expect(Math.abs(x)).toBeLessThan(panel.width / 2 - 1);
      expect(Math.abs(y)).toBeLessThan(panel.height / 2 - 1);
    }
  });

  it('opens every region of the pattern, without falling apart', () => {
    // A corner that fails to close leaves solid metal and drops this below 0.3.
    expect(openness(panel)).toBeGreaterThan(0.38);
    expect(openness(panel)).toBeLessThan(0.55);
  });

  it('is mirror symmetric', () => {
    const area = (side: 1 | -1) =>
      panel.holes
        .filter((hole) => hole.every(([x]) => x * side >= -1e-6))
        .reduce((sum, hole) => sum + Math.abs(signedArea(hole)), 0);
    expect(area(1)).toBeCloseTo(area(-1), 3);
  });
});

describe('lantern', () => {
  it.each(SIZE_IDS)('adds up to the promised height (%s)', (size) => {
    const lantern = buildLantern({ sides: 8, pattern: 'khatam', size });
    expect(lantern.roofHeight + lantern.panel.height + lantern.baseHeight).toBeCloseTo(lantern.height);
  });

  it('needs more cutting for a finer pattern', () => {
    const coarse = buildPanel('khatam', 8, 100, 200);
    const fine = buildPanel('khatam', 6, 100, 200);
    expect(cutLength(fine)).toBeGreaterThan(cutLength(coarse));
  });
});

describe('panelToSvg', () => {
  it('uses real millimetres and escapes the title', () => {
    const svg = panelToSvg(buildPanel('khatam', 8, 100, 200), '<b>');
    expect(svg).toContain('width="100mm"');
    expect(svg).not.toContain('<b>');
  });
});
