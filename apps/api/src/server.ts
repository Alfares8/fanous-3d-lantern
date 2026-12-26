import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { SqliteOrderStore } from './orders.ts';

const config = loadConfig();
const orders = new SqliteOrderStore(config.DATABASE_FILE);
const server = createApp({ orders, corsOrigins: config.CORS_ORIGINS }).listen(config.PORT, () => {
  console.log(`Fanous API on http://localhost:${config.PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => server.close(() => orders.close()));
}
