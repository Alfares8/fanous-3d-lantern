import { buildPanel, toPath, type GlassId, type MetalId, type PatternId, type Sides } from '@fanous/core';
import { useMemo } from 'react';
import { GLASS_LOOK, METAL_LOOK } from '../scene/looks.ts';

/** The lantern seen from above. */
export function PlanSample({ sides }: { sides: Sides }) {
  const points = Array.from({ length: sides }, (_, i) => {
    const angle = ((i + 0.5) / sides) * Math.PI * 2;
    return `${20 + 15 * Math.sin(angle)},${20 + 15 * Math.cos(angle)}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 40 40" className="size-9" aria-hidden="true">
      <polygon points={points} fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="2" fill="currentColor" />
    </svg>
  );
}

/** A square piece of the real pattern, computed by the same code as the lantern. */
export function PatternSample({ pattern }: { pattern: PatternId }) {
  const path = useMemo(() => toPath(buildPanel(pattern, 6, 100, 100).holes), [pattern]);
  return (
    <svg viewBox="-36 -36 72 72" className="aspect-square w-full max-w-24 bg-ink" aria-hidden="true">
      <path d={path} className="fill-paper" />
    </svg>
  );
}

export function MetalSample({ metal }: { metal: MetalId }) {
  const { color } = METAL_LOOK[metal];
  return (
    <span
      aria-hidden="true"
      className="h-9 w-full max-w-20"
      style={{ background: `linear-gradient(100deg, ${color}, color-mix(in oklab, ${color}, white 45%) 42%, ${color} 58%, color-mix(in oklab, ${color}, black 28%))` }}
    />
  );
}

export function GlassSample({ glass }: { glass: GlassId }) {
  return <span aria-hidden="true" className="h-9 w-full max-w-20 opacity-90" style={{ background: GLASS_LOOK[glass].color }} />;
}
