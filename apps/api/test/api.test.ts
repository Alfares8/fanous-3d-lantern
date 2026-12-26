import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG, quote } from '@fanous/core';
import { createApp } from '../src/app.ts';
import { SqliteOrderStore } from '../src/orders.ts';

let server: Server;
let base: string;
const orders = new SqliteOrderStore(':memory:');

beforeAll(async () => {
  const app = createApp({ orders, corsOrigins: ['https://shop.example'], ordersPerMinute: 4 });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  orders.close();
});

const post = (path: string, body: unknown) =>
  fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

const order = { config: DEFAULT_CONFIG, quantity: 2, name: 'Lina', city: 'Basel' };

describe('quotes', () => {
  it('prices a lantern', async () => {
    const response = await post('/quotes', DEFAULT_CONFIG);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(quote(DEFAULT_CONFIG));
  });

  it('explains what is wrong with a bad request', async () => {
    const response = await post('/quotes', { ...DEFAULT_CONFIG, metal: 'gold' });
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: 'invalid_request', details: [{ field: 'metal' }] });
  });
});

describe('orders', () => {
  it('stores an order with a price from the server', async () => {
    const created = await post('/orders', order);
    expect(created.status).toBe(201);
    const receipt = (await created.json()) as { id: string; total: number };
    expect(receipt.total).toBe(quote(DEFAULT_CONFIG).total * 2);

    const found = await fetch(`${base}/orders/${receipt.id}`);
    expect(await found.json()).toEqual(receipt);
  });

  it('never repeats personal data in an answer', async () => {
    const text = await (await post('/orders', order)).text();
    expect(text).not.toContain('Lina');
  });

  it('rejects a price from the client', async () => {
    expect((await post('/orders', { ...order, total: 1 })).status).toBe(400);
  });

  it('slows down repeated orders', async () => {
    await post('/orders', order);
    expect((await post('/orders', order)).status).toBe(429);
  });

  it('answers 404 for an unknown order and 400 for a malformed id', async () => {
    expect((await fetch(`${base}/orders/7f3e2f0c-3f5d-4c61-9c0b-0f4b1f0e9a11`)).status).toBe(404);
    expect((await fetch(`${base}/orders/1`)).status).toBe(400);
  });
});

describe('panel.svg', () => {
  it('returns a cutting file', async () => {
    const response = await fetch(`${base}/panel.svg?sides=8&pattern=khatam&size=small`);
    expect(response.headers.get('content-type')).toContain('image/svg+xml');
    expect(await response.text()).toContain('mm"');
  });

  it('refuses unknown patterns', async () => {
    expect((await fetch(`${base}/panel.svg?sides=7&pattern=x&size=small`)).status).toBe(400);
  });
});

describe('security', () => {
  it('sends protective headers and hides the framework', async () => {
    const { headers } = await fetch(`${base}/health`);
    expect(headers.get('x-content-type-options')).toBe('nosniff');
    expect(headers.get('x-powered-by')).toBeNull();
  });

  it('only allows the configured web origin', async () => {
    const allowed = await fetch(`${base}/health`, { headers: { Origin: 'https://shop.example' } });
    const refused = await fetch(`${base}/health`, { headers: { Origin: 'https://evil.example' } });
    expect(allowed.headers.get('access-control-allow-origin')).toBe('https://shop.example');
    expect(refused.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('refuses oversized and broken bodies without leaking details', async () => {
    const broken = await fetch(`${base}/quotes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    expect(broken.status).toBe(400);
    expect(await broken.json()).toEqual({ error: 'invalid_request' });
    expect((await post('/quotes', { blob: 'x'.repeat(20_000) })).status).toBe(413);
  });
});
