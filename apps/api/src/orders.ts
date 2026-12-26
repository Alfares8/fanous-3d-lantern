import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { quote, type OrderReceipt, type OrderRequest } from '@fanous/core';

/** What the routes need from storage. Tests and other databases only have to match this. */
export interface OrderStore {
  create(request: OrderRequest): OrderReceipt;
  find(id: string): OrderReceipt | null;
}

interface Row {
  id: string;
  created_at: string;
  quantity: number;
  total: number;
}

const toReceipt = (row: Row): OrderReceipt => ({
  id: row.id,
  createdAt: row.created_at,
  quantity: row.quantity,
  total: row.total,
  currency: 'EUR',
});

export class SqliteOrderStore implements OrderStore {
  readonly #db: DatabaseSync;

  constructor(file: string) {
    this.#db = new DatabaseSync(file);
    this.#db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        name TEXT NOT NULL,
        city TEXT NOT NULL,
        config TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        total INTEGER NOT NULL CHECK (total > 0)
      ) STRICT;
    `);
  }

  create({ config, quantity, name, city }: OrderRequest): OrderReceipt {
    const row: Row = {
      id: randomUUID(),
      created_at: new Date().toISOString(),
      quantity,
      // The price is always worked out here. The client never gets to name one.
      total: quote(config).total * quantity,
    };
    this.#db
      .prepare('INSERT INTO orders (id, created_at, name, city, config, quantity, total) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(row.id, row.created_at, name, city, JSON.stringify(config), row.quantity, row.total);
    return toReceipt(row);
  }

  find(id: string): OrderReceipt | null {
    const row = this.#db.prepare('SELECT id, created_at, quantity, total FROM orders WHERE id = ?').get(id);
    return row ? toReceipt(row as unknown as Row) : null;
  }

  close(): void {
    this.#db.close();
  }
}
