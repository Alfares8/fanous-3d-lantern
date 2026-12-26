import { z } from 'zod';

/** Every setting comes from the environment and is checked once, at start-up. */
const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65_535).default(4000),
  DATABASE_FILE: z.string().min(1).default('fanous.db'),
  /** Comma separated list of web origins that may call the API. */
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173')
    .transform((list) => list.split(',').map((origin) => origin.trim()).filter(Boolean)),
});

export type Config = z.infer<typeof schema>;

export const loadConfig = (env: NodeJS.ProcessEnv = process.env): Config => schema.parse(env);
