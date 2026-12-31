// SPDX-License-Identifier: Apache-2.0
// Applies pending SQL files from migrations/ in order (`yarn db:migrate`).
import { readFileSync, readdirSync } from 'node:fs';

// Neon's Vercel integration also injects a direct (unpooled) URL; prefer it for schema changes.
const url = (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)?.trim();
if (!url) throw new Error('Set DATABASE_URL before running migrations.');
const parsed = new URL(url);
if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) throw new Error('DATABASE_URL must be a PostgreSQL URL.');

const directory = new URL('../migrations/', import.meta.url);
// Neon is reached over WebSocket, any other PostgreSQL server directly.
const { Client } = parsed.hostname.endsWith('.neon.tech') ? await import('@neondatabase/serverless') : (await import('pg')).default;
const client = new Client(url);

try {
  await client.connect();
  await client.query('CREATE TABLE IF NOT EXISTS public.schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  const { rows } = await client.query('SELECT version FROM public.schema_migrations');
  const applied = new Set(rows.map((row) => row.version));
  for (const file of readdirSync(directory).filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort()) {
    const version = file.slice(0, 4);
    if (applied.has(version)) continue;
    await client.query('BEGIN');
    await client.query(readFileSync(new URL(file, directory), 'utf8'));
    await client.query('INSERT INTO public.schema_migrations(version) VALUES ($1)', [version]);
    await client.query('COMMIT');
    console.log(`Applied ${file}`);
  }
} catch (error) {
  // An open transaction is rolled back when the connection closes.
  let detail = String(error?.message || error?.error?.message || 'Migration failed: could not reach the database').replaceAll(url, '[DATABASE_URL]');
  if (parsed.password) detail = detail.replaceAll(parsed.password, '[redacted]');
  console.error(detail);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
