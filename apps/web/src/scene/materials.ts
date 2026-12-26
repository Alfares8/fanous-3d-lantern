import type { GlassId, MetalId } from '@fanous/core';
import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, type Texture } from 'three';
import { GLASS_LOOK, METAL_LOOK } from './looks.ts';

export interface LanternMaterials {
  readonly metal: MeshStandardMaterial;
  readonly glass: MeshPhysicalMaterial;
}

/** `reflections` reaches the metal only. The room must stay dark, or the pattern fades. */
export function createMaterials(metal: MetalId, glass: GlassId, reflections: Texture): LanternMaterials {
  const { color, roughness } = METAL_LOOK[metal];
  const body = new MeshStandardMaterial({ color, roughness, metalness: 1, side: DoubleSide, envMap: reflections, envMapIntensity: 0.55 });
  const pane = new MeshPhysicalMaterial({
    color: GLASS_LOOK[glass].color,
    emissive: new Color(GLASS_LOOK[glass].color),
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.72,
    roughness: 0.35,
    side: DoubleSide,
    depthWrite: false,
  });
  return { metal: body, glass: pane };
}
