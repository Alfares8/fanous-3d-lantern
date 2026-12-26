import { z } from 'zod';
import { GLASS_IDS, METAL_IDS, PATTERN_IDS, SIDES, SIZE_IDS, type LanternConfig } from './catalog.ts';

export const configSchema: z.ZodType<LanternConfig> = z.strictObject({
  sides: z.literal([...SIDES]),
  pattern: z.enum(PATTERN_IDS),
  metal: z.enum(METAL_IDS),
  glass: z.enum(GLASS_IDS),
  size: z.enum(SIZE_IDS),
});

export const MAX_QUANTITY = 20;

export const orderSchema = z.strictObject({
  config: configSchema,
  quantity: z.int().min(1).max(MAX_QUANTITY),
  name: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
});

export type OrderRequest = z.infer<typeof orderSchema>;

export interface OrderReceipt {
  readonly id: string;
  readonly createdAt: string;
  readonly quantity: number;
  readonly total: number;
  readonly currency: 'EUR';
}
