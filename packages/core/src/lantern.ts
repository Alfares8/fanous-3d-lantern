import { SIZE_HEIGHT, type LanternConfig } from './catalog.ts';
import { buildPanel, type Panel } from './geometry/panel.ts';

/** Measurements shared by the 3D view, the cutting file and the price. Millimetres. */
export interface Lantern {
  readonly height: number;
  readonly panel: Panel;
  /** Distance from the axis to the middle of a side. */
  readonly apothem: number;
  /** Distance from the axis to a corner. */
  readonly radius: number;
  readonly roofHeight: number;
  readonly baseHeight: number;
}

const PANEL_WIDTH_RATIO = { 6: 0.3, 8: 0.225 } as const;
const PANEL_HEIGHT_RATIO = 0.5;
const BASE_SHARE = 0.18;

export function buildLantern({ sides, pattern, size }: Pick<LanternConfig, 'sides' | 'pattern' | 'size'>): Lantern {
  const height = SIZE_HEIGHT[size];
  const panel = buildPanel(pattern, sides, height * PANEL_WIDTH_RATIO[sides], height * PANEL_HEIGHT_RATIO);
  const rest = height - panel.height;
  const half = Math.PI / sides;
  return {
    height,
    panel,
    apothem: panel.width / 2 / Math.tan(half),
    radius: panel.width / 2 / Math.sin(half),
    baseHeight: rest * BASE_SHARE,
    roofHeight: rest * (1 - BASE_SHARE),
  };
}
