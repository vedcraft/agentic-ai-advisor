import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const url = process.env.DATABASE_URL?.trim();
if (!url) throw new Error('Set DATABASE_URL before running migrations.');
const parsed = new URL(url);
if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) throw new Error('DATABASE_URL must be a PostgreSQL URL.');
const env = { ...process.env, PGCONNECT_TIMEOUT: '10', PGSSLMODE: 'require' };

function psql(args) {
  const result = spawnSync('psql', ['-X', '-q', '-d', url, '-v', 'ON_ERROR_STOP=1', ...args], { env, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const detail = (result.stderr || 'psql failed').replaceAll(url, '[DATABASE_URL]');
    throw new Error(parsed.password ? detail.replaceAll(parsed.password, '[redacted]') : detail);
  }
  return result.stdout.trim();
}

psql(['-c', 'CREATE TABLE IF NOT EXISTS public.schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())']);
const applied = new Set(psql(['-At', '-c', 'SELECT version FROM public.schema_migrations']).split('\n').filter(Boolean));
for (const file of readdirSync(new URL('../migrations/', import.meta.url)).filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort()) {
  const version = file.slice(0, 4);
  if (applied.has(version)) continue;
  const path = join(new URL('../migrations/', import.meta.url).pathname, file);
  psql(['-1', '-f', path, '-c', `INSERT INTO public.schema_migrations(version) VALUES ('${version}')`]);
  console.log(`Applied ${file}`);
}
