import type { GlassId, MetalId } from '@fanous/core';

/** Colours shared by the 3D view and the samples in the form. Free of Three.js on purpose. */
export const METAL_LOOK: Readonly<Record<MetalId, { readonly color: string; readonly roughness: number }>> = {
  brass: { color: '#c9973f', roughness: 0.3 },
  copper: { color: '#c06a42', roughness: 0.32 },
  steel: { color: '#4a4e59', roughness: 0.46 },
};

export const GLASS_LOOK: Readonly<Record<GlassId, { readonly color: string; /** Light after the glass. */ readonly light: string }>> = {
  amber: { color: '#ff9a2e', light: '#ff9d45' },
  emerald: { color: '#1fae72', light: '#6fe29b' },
  cobalt: { color: '#2f62e6', light: '#7f9fff' },
  clear: { color: '#ffe3b0', light: '#ffcb8f' },
};
