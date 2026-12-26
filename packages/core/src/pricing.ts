import type { GlassId, LanternConfig, MetalId } from './catalog.ts';
import { cutLength } from './geometry/panel.ts';
import { buildLantern } from './lantern.ts';

export const PRICE_LINES = ['metal', 'cutting', 'glass', 'assembly'] as const;
export type PriceLine = (typeof PRICE_LINES)[number];

/** Amounts are in cents. Every line is a round number of euros, so the list adds up on paper too. */
export interface Quote {
  readonly currency: 'EUR';
  readonly lines: Readonly<Record<PriceLine, number>>;
  readonly total: number;
  readonly facts: { readonly openings: number; readonly cutMetres: number };
}

const METAL_CENTS_PER_M2: Readonly<Record<MetalId, number>> = { brass: 21_000, copper: 24_500, steel: 13_000 };
const GLASS_CENTS_PER_M2: Readonly<Record<GlassId, number>> = {
  clear: 9_000,
  amber: 13_500,
  emerald: 15_500,
  cobalt: 15_500,
};
const CUT_CENTS_PER_METRE = 95;
const ASSEMBLY_CENTS = 3_900;
const ASSEMBLY_CENTS_PER_SIDE = 450;
/** Roof, base and offcuts, relative to the metal in the sides. */
const EXTRA_METAL = 1.6;

/** Nobody writes 221.17 on a price tag. */
const roundToEuros = (cents: number): number => Math.round(cents / 100) * 100;

export function quote(config: LanternConfig): Quote {
  const { panel } = buildLantern(config);
  const wallArea = (panel.width * panel.height * config.sides) / 1e6;
  const cutMetres = (cutLength(panel) * config.sides) / 1e3;

  const lines: Record<PriceLine, number> = {
    metal: roundToEuros(wallArea * EXTRA_METAL * METAL_CENTS_PER_M2[config.metal]),
    cutting: roundToEuros(cutMetres * CUT_CENTS_PER_METRE),
    glass: roundToEuros(wallArea * GLASS_CENTS_PER_M2[config.glass]),
    assembly: roundToEuros(ASSEMBLY_CENTS + ASSEMBLY_CENTS_PER_SIDE * config.sides),
  };

  return {
    currency: 'EUR',
    lines,
    total: PRICE_LINES.reduce((sum, line) => sum + lines[line], 0),
    facts: { openings: panel.holes.length * config.sides, cutMetres: Math.round(cutMetres * 10) / 10 },
  };
}
