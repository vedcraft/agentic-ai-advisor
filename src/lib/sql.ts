// SPDX-License-Identifier: Apache-2.0
// Database connections. Neon speaks HTTP; any other PostgreSQL server uses a normal connection pool.
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { Pool, type PoolClient } from 'pg';

export type Sql = NeonQueryFunction<false, false>;

const pools = new Map<string, Pool>();

function poolFor(url: string): Pool {
  let pool = pools.get(url);
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 10, connectionTimeoutMillis: 10_000 });
    // Without a listener, a dropped idle connection would stop the process.
    pool.on('error', (error) => console.error('Idle database connection failed.', error.message));
    pools.set(url, pool);
  }
  return pool;
}

/** Like Neon's, a query runs when it is awaited, so that `transaction` can run it instead. */
class PendingQuery implements PromiseLike<Record<string, unknown>[]> {
  constructor(private pool: Pool, private text: string, private values?: unknown[]) {}
  async run(client: Pool | PoolClient) { return (await client.query(this.text, this.values)).rows; }
  then<A, B>(done?: ((rows: Record<string, unknown>[]) => A | PromiseLike<A>) | null, failed?: ((reason: unknown) => B | PromiseLike<B>) | null) { return this.run(this.pool).then(done, failed); }
  catch<B>(failed: (reason: unknown) => B | PromiseLike<B>) { return this.run(this.pool).catch(failed); }
}

async function transaction(pool: Pool, queries: PendingQuery[]) {
  const client = await pool.connect();
  let broken: Error | undefined;
  try {
    await client.query('BEGIN');
    const results = [];
    for (const query of queries) results.push(await query.run(client));
    await client.query('COMMIT');
    return results;
  } catch (error) {
    await client.query('ROLLBACK').catch((reason: Error) => { broken = reason; });
    throw error;
  } finally {
    client.release(broken);
  }
}

/** The app uses only `query` and `transaction`, which behave the same for both kinds of server. */
export function connect(url: string): Sql {
  if (new URL(url).hostname.endsWith('.neon.tech')) return neon(url);
  const pool = poolFor(url);
  return {
    query: (text: string, values?: unknown[]) => new PendingQuery(pool, text, values),
    transaction: (queries: PendingQuery[]) => transaction(pool, queries),
  } as unknown as Sql;
}
