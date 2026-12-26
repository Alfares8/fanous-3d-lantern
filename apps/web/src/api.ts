import { quote, type OrderReceipt, type OrderRequest } from '@fanous/core';

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '');

export const isDemo = !API_URL;

export type OrderFailure = 'network' | 'too-many';

export class OrderError extends Error {
  constructor(readonly reason: OrderFailure) {
    super(reason);
  }
}

export async function placeOrder(request: OrderRequest): Promise<OrderReceipt> {
  if (!API_URL) return simulateOrder(request);
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
  } catch {
    throw new OrderError('network');
  }
  if (response.status === 429) throw new OrderError('too-many');
  if (!response.ok) throw new OrderError('network');
  return (await response.json()) as OrderReceipt;
}

/** Same answer as the server, worked out by the same code, but nothing leaves the browser. */
async function simulateOrder({ config, quantity }: OrderRequest): Promise<OrderReceipt> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    quantity,
    total: quote(config).total * quantity,
    currency: 'EUR',
  };
}
