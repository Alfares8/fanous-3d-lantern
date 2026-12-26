import type { Panel } from './panel.ts';
import type { Polygon } from './vec.ts';

const mm = (value: number): string => String(Math.round(value * 100) / 100);

/** SVG path for a list of closed polygons. The y axis is flipped: SVG grows downwards. */
export const toPath = (polygons: readonly Polygon[]): string =>
  polygons.map((polygon) => `M${polygon.map(([x, y]) => `${mm(x)} ${mm(-y)}`).join('L')}Z`).join('');

/** Cutting file in real millimetres, one hairline path per operation. */
export function panelToSvg(panel: Panel, title: string): string {
  const { width, height } = panel;
  const outline = `M${mm(-width / 2)} ${mm(-height / 2)}h${mm(width)}v${mm(height)}h${mm(-width)}Z`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${mm(width)}mm" height="${mm(height)}mm" viewBox="${mm(-width / 2)} ${mm(-height / 2)} ${mm(width)} ${mm(height)}">`,
    `<title>${escapeXml(title)}</title>`,
    `<g fill="none" stroke="#f00" stroke-width="0.1">`,
    `<path id="openings" d="${toPath(panel.holes)}"/>`,
    `<path id="outline" d="${outline}"/>`,
    `</g></svg>`,
  ].join('\n');
}

const escapeXml = (text: string): string =>
  text.replace(/[<>&"']/g, (character) => `&#${character.charCodeAt(0)};`);
