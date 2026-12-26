import type { TilingId } from './geometry/tilings.ts';

/** Everything a customer can choose. Texts live in the web app, prices live in pricing.ts. */
export const SIDES = [6, 8] as const;
export const PATTERN_IDS = ['khatam', 'shams', 'thurayya'] as const;
export const METAL_IDS = ['brass', 'copper', 'steel'] as const;
export const GLASS_IDS = ['amber', 'emerald', 'cobalt', 'clear'] as const;
export const SIZE_IDS = ['small', 'medium', 'large'] as const;

export type Sides = (typeof SIDES)[number];
export type PatternId = (typeof PATTERN_IDS)[number];
export type MetalId = (typeof METAL_IDS)[number];
export type GlassId = (typeof GLASS_IDS)[number];
export type SizeId = (typeof SIZE_IDS)[number];

export interface LanternConfig {
  readonly sides: Sides;
  readonly pattern: PatternId;
  readonly metal: MetalId;
  readonly glass: GlassId;
  readonly size: SizeId;
}

export const DEFAULT_CONFIG: LanternConfig = {
  sides: 8,
  pattern: 'khatam',
  metal: 'brass',
  glass: 'amber',
  size: 'medium',
};

export interface PatternSpec {
  readonly tiling: TilingId;
  /** Angle between the tile edge and the rays, in degrees. Larger means sharper stars. */
  readonly contactAngle: number;
  /** Width of the metal between two openings, relative to the tile edge. */
  readonly strap: number;
  /** How often the pattern repeats across one side. */
  readonly columns: Readonly<Record<Sides, number>>;
}

export const PATTERNS: Readonly<Record<PatternId, PatternSpec>> = {
  khatam: { tiling: '4.8.8', contactAngle: 67.5, strap: 0.2, columns: { 6: 3, 8: 2 } },
  shams: { tiling: '3.12.12', contactAngle: 75, strap: 0.22, columns: { 6: 2, 8: 1 } },
  thurayya: { tiling: '4.6.12', contactAngle: 70, strap: 0.22, columns: { 6: 1, 8: 1 } },
};

/** Total height in millimetres, from the hanging ring to the foot. */
export const SIZE_HEIGHT: Readonly<Record<SizeId, number>> = { small: 350, medium: 500, large: 700 };
