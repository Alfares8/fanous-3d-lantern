import type { GlassId, MetalId, PatternId, PriceLine, Sides, SizeId } from '@fanous/core';

/** Every language must fill in all of these, or the build fails. */
export interface Texts {
  readonly brand: string;
  readonly intro: string;
  readonly groups: { sides: string; pattern: string; metal: string; glass: string; size: string };
  readonly sides: Record<Sides, string>;
  readonly patterns: Record<PatternId, string>;
  readonly metals: Record<MetalId, string>;
  readonly glass: Record<GlassId, string>;
  readonly sizes: Record<SizeId, string>;
  readonly drawing: string;
  readonly download: string;
  readonly openings: string;
  readonly cutLength: string;
  readonly metres: string;
  readonly millimetres: string;
  readonly lines: Record<PriceLine, string>;
  readonly total: string;
  readonly order: string;
  readonly lightOn: string;
  readonly lightOff: string;
  readonly views: { lantern: string; wall: string; detail: string };
  readonly viewsLabel: string;
  readonly language: string;
  readonly stage: string;
  readonly noWebgl: string;
  readonly form: {
    title: string;
    name: string;
    city: string;
    quantity: string;
    send: string;
    sending: string;
    close: string;
    demo: string;
    doneTitle: string;
    doneDemo: string;
    doneLive: string;
    failed: string;
    tooMany: string;
  };
}
