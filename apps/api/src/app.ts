import cors from 'cors';
import express, { type ErrorRequestHandler, type Express, type Request } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { z } from 'zod';
import {
  buildLantern,
  configSchema,
  GLASS_IDS,
  METAL_IDS,
  orderSchema,
  panelToSvg,
  PATTERN_IDS,
  quote,
  SIDES,
  SIZE_IDS,
} from '@fanous/core';
import type { OrderStore } from './orders.ts';

export interface AppOptions {
  readonly orders: OrderStore;
  readonly corsOrigins: readonly string[];
  /** Orders one address may place per minute. */
  readonly ordersPerMinute?: number;
}

class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly details?: unknown,
  ) {
    super(code);
  }
}

/** Validates untrusted input and turns a failure into a readable 400 answer. */
function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  throw new HttpError(
    400,
    'invalid_request',
    result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message })),
  );
}

const panelQuery = z.object({
  sides: z.coerce.number().pipe(z.literal([...SIDES])),
  pattern: z.enum(PATTERN_IDS),
  size: z.enum(SIZE_IDS),
});

const orderId = (request: Request): string => parse(z.uuid(), request.params['id']);

export function createApp({ orders, corsOrigins, ordersPerMinute = 10 }: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: [...corsOrigins] }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.get('/api/catalog', (_request, response) => {
    response.json({ sides: SIDES, patterns: PATTERN_IDS, metals: METAL_IDS, glass: GLASS_IDS, sizes: SIZE_IDS });
  });

  app.post('/api/quotes', (request, response) => {
    response.json(quote(parse(configSchema, request.body)));
  });

  app.get('/api/panel.svg', (request, response) => {
    const { sides, pattern, size } = parse(panelQuery, request.query);
    const { panel } = buildLantern({ sides, pattern, size });
    response
      .type('image/svg+xml')
      .set('Cache-Control', 'public, max-age=86400')
      .set('Content-Disposition', `attachment; filename="fanous-${pattern}-${sides}-${size}.svg"`)
      .send(panelToSvg(panel, `Fanous ${pattern} ${sides} ${size}`));
  });

  const orderLimit = rateLimit({ windowMs: 60_000, limit: ordersPerMinute, standardHeaders: 'draft-8', legacyHeaders: false });

  app.post('/api/orders', orderLimit, (request, response) => {
    const receipt = orders.create(parse(orderSchema, request.body));
    response.status(201).location(`/api/orders/${receipt.id}`).json(receipt);
  });

  app.get('/api/orders/:id', (request, response) => {
    const receipt = orders.find(orderId(request));
    if (!receipt) throw new HttpError(404, 'order_not_found');
    response.json(receipt);
  });

  app.use(() => {
    throw new HttpError(404, 'not_found');
  });
  app.use(errorHandler);
  return app;
}

/** Known errors keep their status, anything else is logged and answered without internals. */
const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) return next(error);
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: error.code, details: error.details });
    return;
  }
  const status = (error as { status?: unknown } | null)?.status;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    response.status(status).json({ error: 'invalid_request' });
    return;
  }
  console.error(error);
  response.status(500).json({ error: 'internal_error' });
};
