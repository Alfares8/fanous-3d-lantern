import { describe, expect, it } from 'vitest';
import { configSchema, DEFAULT_CONFIG, orderSchema, PRICE_LINES, quote } from '../src/index.ts';

describe('quote', () => {
  it('has round prices that add up', () => {
    const result = quote(DEFAULT_CONFIG);
    expect(result.total).toBe(PRICE_LINES.reduce((sum, line) => sum + result.lines[line], 0));
    for (const amount of Object.values(result.lines)) expect(amount % 100).toBe(0);
  });

  it('charges more for a larger lantern', () => {
    const small = quote({ ...DEFAULT_CONFIG, size: 'small' }).total;
    const large = quote({ ...DEFAULT_CONFIG, size: 'large' }).total;
    expect(large).toBeGreaterThan(small);
  });
});

describe('schemas', () => {
  it('accepts the default lantern and rejects unknown options', () => {
    expect(configSchema.safeParse(DEFAULT_CONFIG).success).toBe(true);
    expect(configSchema.safeParse({ ...DEFAULT_CONFIG, metal: 'gold' }).success).toBe(false);
    expect(configSchema.safeParse({ ...DEFAULT_CONFIG, total: 1 }).success).toBe(false);
  });

  it('refuses a price sent by the client', () => {
    const order = { config: DEFAULT_CONFIG, quantity: 1, name: 'Lina', city: 'Basel' };
    expect(orderSchema.safeParse(order).success).toBe(true);
    expect(orderSchema.safeParse({ ...order, total: 1 }).success).toBe(false);
    expect(orderSchema.safeParse({ ...order, quantity: 0 }).success).toBe(false);
  });
});
