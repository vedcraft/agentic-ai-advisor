import 'server-only';
import { neon } from '@neondatabase/serverless';
import { MemoryClient } from 'mem0ai';
import { scopedId } from '@/lib/scoped-id';
import { database } from './workspace-snapshots';

type Sql = ReturnType<typeof neon<false, false>>;
export type Account = { subject: string; email?: string; name?: string };
export type DataRequestOptions = { clientIds: string[]; databaseUrl?: string; mem0ApiKey?: string };
export type StoreResult = { store: string; status: 'deleted' | 'not configured' | 'failed' };

/** Remember which Mem0 identities belong to an account, so that deletion can reach all of them. */
export async function recordMemoryScope(owner: string, memoryUserId: string): Promise<void> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return;
  // A failure here blocks the memory write: we do not store what we could not later delete.
  await neon(url).query('INSERT INTO user_memory_scopes(user_id,memory_user_id) VALUES ($1::uuid,$2) ON CONFLICT DO NOTHING', [owner, memoryUserId]);
}

/** Workspace row IDs owned by the account, including ones known only to this browser. */
async function resourceIds(sql: Sql, subject: string, clientIds: string[]): Promise<string[]> {
  const owner = scopedId('user', subject);
  const rows = await sql.query(`SELECT id::text AS id FROM advisor_workspaces WHERE owner_user_id=$1::uuid
    UNION SELECT id::text FROM dark_factory_workspaces WHERE owner_user_id=$1::uuid
    UNION SELECT split_part(id,':',1) FROM advisor_chat_threads WHERE owner_user_id=$1::uuid`, [owner]);
  const derived = clientIds.flatMap((id) => ['advisor', 'factory'].map((kind) => scopedId('resource', subject, kind, id.toLowerCase())));
  return [...new Set([...rows.map((row) => String(row.id)), ...derived])];
}

/** The server database, plus the user's own Neon database when this request supplies one. */
async function databases(overrideUrl?: string) {
  const found: { label: string; sql: Sql; primary: boolean }[] = [];
  const primary = await database();
  if (primary) found.push({ label: 'Application database', sql: primary, primary: true });
  if (overrideUrl && overrideUrl !== process.env.DATABASE_URL?.trim()) {
    const sql = await database(overrideUrl);
    if (sql) found.push({ label: 'Your Neon database', sql, primary: false });
  }
  return found;
}

async function memoryScopes(subject: string, clientIds: string[]) {
  const owner = scopedId('user', subject);
  const sql = await database();
  const recorded = sql ? await sql.query('SELECT memory_user_id FROM user_memory_scopes WHERE user_id=$1::uuid', [owner]) : [];
  return [...new Set([...recorded.map((row) => String(row.memory_user_id)), ...clientIds.map((id) => scopedId('resource', subject, 'memory', id))])];
}

function memoryClient(overrideKey?: string) {
  const apiKey = overrideKey?.trim() || process.env.MEM0_API_KEY?.trim();
  return apiKey ? new MemoryClient({ apiKey, host: process.env.MEM0_BASE_URL?.trim() || undefined }) : null;
}

/** Delete from the deployment's Mem0 project and, if different, the user's own. */
async function deleteMemory(subject: string, options: DataRequestOptions): Promise<StoreResult> {
  const keys = [...new Set([process.env.MEM0_API_KEY?.trim(), options.mem0ApiKey?.trim()].filter((key): key is string => Boolean(key)))];
  try {
    const scopes = await memoryScopes(subject, options.clientIds);
    if (!keys.length) return { store: 'Mem0 memory', status: 'not configured' };
    for (const key of keys) {
      const mem0 = memoryClient(key)!;
      // Never call deleteAll without a userId: an unfiltered call targets other people's memories.
      for (const userId of scopes) if (userId) await mem0.deleteAll({ userId });
    }
    const sql = await database();
    if (sql) await sql.query('DELETE FROM user_memory_scopes WHERE user_id=$1::uuid', [scopedId('user', subject)]);
    return { store: 'Mem0 memory', status: 'deleted' };
  } catch {
    return { store: 'Mem0 memory', status: 'failed' };
  }
}

async function deleteRows(sql: Sql, subject: string, clientIds: string[], primary: boolean): Promise<void> {
  const owner = scopedId('user', subject);
  const ids = await resourceIds(sql, subject, clientIds);
  // Order matters: workspaces and organizations restrict the deletion of their owner.
  const queries = [
    sql.query('DELETE FROM journey_events WHERE user_id=$1::uuid OR workspace_id=ANY($2::uuid[])', [owner, ids]),
    sql.query('DELETE FROM advisor_conversation_histories WHERE workspace_id=ANY($1::uuid[])', [ids]),
    sql.query('DELETE FROM advisor_workspace_snapshots WHERE id=ANY($1::uuid[])', [ids]),
    sql.query('DELETE FROM advisor_chat_threads WHERE owner_user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM dark_factory_events WHERE user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM dark_factory_workspaces WHERE owner_user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM advisor_workspaces WHERE owner_user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM organizations WHERE created_by_user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM users WHERE id=$1::uuid', [owner]),
  ];
  // The consent history is kept as proof of agreement, stripped of the email address.
  if (primary) queries.push(sql.query('UPDATE terms_acceptances SET email=NULL, revoked_at=coalesce(revoked_at,now()) WHERE user_id=$1::uuid', [owner]));
  await sql.transaction(queries);
}

export async function deleteAccountData(account: Account, options: DataRequestOptions): Promise<{ complete: boolean; results: StoreResult[] }> {
  // Memory goes first because its identifiers are read from the database.
  const results = [await deleteMemory(account.subject, options)];
  try {
    const targets = await databases(options.databaseUrl);
    if (!targets.length) results.push({ store: 'Application database', status: 'not configured' });
    for (const target of targets) {
      try {
        await deleteRows(target.sql, account.subject, options.clientIds, target.primary);
        results.push({ store: target.label, status: 'deleted' });
      } catch {
        results.push({ store: target.label, status: 'failed' });
      }
    }
  } catch {
    results.push({ store: 'Your Neon database', status: 'failed' });
  }
  const complete = results.every((result) => result.status !== 'failed');
  try {
    const sql = await database();
    if (sql) await sql.query('INSERT INTO data_deletion_requests(user_id,completed) VALUES ($1::uuid,$2)', [scopedId('user', account.subject), complete]);
  } catch (error) {
    console.error('Could not log the deletion request.', error instanceof Error ? error.message : '');
  }
  return { complete, results };
}

/** Everything the app holds about the account, for the right to know and to portability. */
export async function exportAccountData(account: Account, options: DataRequestOptions) {
  const owner = scopedId('user', account.subject);
  const stores: Record<string, unknown> = {};
  for (const target of await databases(options.databaseUrl)) {
    const { sql } = target;
    const ids = await resourceIds(sql, account.subject, options.clientIds);
    stores[target.label] = {
      users: await sql.query('SELECT * FROM users WHERE id=$1::uuid', [owner]),
      termsAcceptances: target.primary ? await sql.query('SELECT * FROM terms_acceptances WHERE user_id=$1::uuid', [owner]) : [],
      organizations: await sql.query('SELECT * FROM organizations WHERE created_by_user_id=$1::uuid', [owner]),
      // The snapshot holds the full workspace, of which the other workspace tables are projections.
      workspaceSnapshots: await sql.query('SELECT * FROM advisor_workspace_snapshots WHERE id=ANY($1::uuid[])', [ids]),
      conversations: await sql.query('SELECT * FROM advisor_conversation_histories WHERE workspace_id=ANY($1::uuid[])', [ids]),
      softwareFactory: await sql.query('SELECT * FROM dark_factory_workspaces WHERE owner_user_id=$1::uuid', [owner]),
      decisionRuns: await sql.query('SELECT run.* FROM dark_factory_jev_runs run JOIN dark_factory_workspaces w ON w.id=run.workspace_id WHERE w.owner_user_id=$1::uuid', [owner]),
      journeyEvents: await sql.query('SELECT * FROM journey_events WHERE user_id=$1::uuid OR workspace_id=ANY($2::uuid[])', [owner, ids]),
    };
  }
  const memories: unknown[] = [];
  let memoryError: string | undefined;
  const mem0 = memoryClient(options.mem0ApiKey);
  if (mem0) {
    try {
      for (const userId of await memoryScopes(account.subject, options.clientIds)) {
        if (userId) memories.push(...(await mem0.getAll({ filters: { user_id: userId }, pageSize: 100 })).results ?? []);
      }
    } catch { memoryError = 'Memory could not be read. Try again.'; }
  }
  return { exportedAt: new Date().toISOString(), account: { email: account.email, name: account.name, subject: account.subject }, stores, memories, ...(memoryError ? { memoryError } : {}) };
}
