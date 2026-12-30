// SPDX-License-Identifier: Apache-2.0
// Exports and deletes everything held for an account, across databases and Mem0.
import 'server-only';
import { createHmac } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { MemoryClient } from 'mem0ai';
import { scopedId } from '@/lib/scoped-id';
import { database } from './workspace-snapshots';
import { clearPromptCache } from './saved-prompts';
import { isDemoSession } from './demo/session';

type Sql = ReturnType<typeof neon<false, false>>;
const APP_DATABASE = 'Application database';
const OWN_DATABASE = 'Your Neon database';
export type Account = { subject: string; email?: string; name?: string };
export type DataRequestOptions = { clientIds: string[]; databaseUrl?: string; mem0ApiKey?: string };
export type StoreResult = { store: string; status: 'deleted' | 'not configured' | 'failed' | 'needs key' };

/** Identify which Mem0 key holds a memory without storing the key. */
function memoryKeyId(overrideKey?: string): string {
  const key = overrideKey?.trim();
  const serverKey = process.env.MEM0_API_KEY?.trim();
  if (!key || key === serverKey) return 'server';
  const secret = process.env.MEM0_KEY_ID_SECRET?.trim() || serverKey || 'mem0-key-id-fallback';
  return createHmac('sha256', secret).update(key).digest('hex');
}

/** Remember which Mem0 identities belong to an account, so that deletion can reach all of them. */
export async function recordMemoryScope(owner: string, memoryUserId: string, overrideKey?: string): Promise<void> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return;
  await neon(url).query('INSERT INTO user_memory_scopes(user_id,memory_user_id,key_id) VALUES ($1::uuid,$2,$3) ON CONFLICT DO NOTHING', [owner, memoryUserId, memoryKeyId(overrideKey)]);
}

/** The server database, plus the user's own Neon database when this request supplies a usable one. */
async function databases(overrideUrl?: string) {
  const found: { label: string; sql: Sql; primary: boolean }[] = [];
  const primary = await database();
  if (primary) found.push({ label: APP_DATABASE, sql: primary, primary: true });
  let overrideFailed = false;
  if (overrideUrl && overrideUrl !== process.env.DATABASE_URL?.trim()) {
    // A bad URL in Settings must never stop the application database from being processed.
    try {
      const sql = await database(overrideUrl);
      if (sql) found.push({ label: OWN_DATABASE, sql, primary: false });
    } catch { overrideFailed = true; }
  }
  return { found, overrideFailed };
}

/** Memory identities to clear: those recorded for the account and those this browser knows about. */
async function memoryScopes(subject: string, clientIds: string[]) {
  const sql = await database();
  const recorded = sql ? await sql.query('SELECT memory_user_id, key_id FROM user_memory_scopes WHERE user_id=$1::uuid', [scopedId('user', subject)]) : [];
  return {
    scopes: [...new Set([...recorded.map((row) => String(row.memory_user_id)), ...clientIds.map((id) => scopedId('resource', subject, 'memory', id))])].filter(Boolean),
    keyIds: [...new Set(recorded.map((row) => String(row.key_id)))],
  };
}

/** The deployment's Mem0 key and, if different, the user's own. */
function memoryClients(overrideKey?: string) {
  const host = process.env.MEM0_BASE_URL?.trim() || undefined;
  const byId = new Map<string, string>();
  for (const key of [process.env.MEM0_API_KEY, overrideKey]) if (key?.trim()) byId.set(memoryKeyId(key), key.trim());
  return [...byId].map(([id, apiKey]) => ({ id, mem0: new MemoryClient({ apiKey, host }) }));
}

async function deleteMemory(subject: string, options: DataRequestOptions): Promise<StoreResult> {
  const store = 'Mem0 memory';
  try {
    const { scopes, keyIds } = await memoryScopes(subject, options.clientIds);
    // A demo account records no Mem0 identity, so Mem0 is only called for one used before it became a demo.
    const clients = !keyIds.length && await isDemoSession() ? [] : memoryClients(options.mem0ApiKey);
    const sql = await database();
    for (const { id, mem0 } of clients) {
      // Never call deleteAll without a userId: an unfiltered call targets other people's memories.
      for (const userId of scopes) await mem0.deleteAll({ userId });
      // Forget only what this key could reach, so the rest can be retried.
      if (sql) await sql.query('DELETE FROM user_memory_scopes WHERE user_id=$1::uuid AND key_id=$2', [scopedId('user', subject), id]);
    }
    if (keyIds.some((keyId) => !clients.some((client) => client.id === keyId))) return { store, status: 'needs key' };
    return { store, status: clients.length ? 'deleted' : 'not configured' };
  } catch {
    return { store, status: 'failed' };
  }
}

/**
 * Deletes for the tables replaced by migration 0008, which exist until they are dropped, and on a user's
 * own database that has not been migrated. Some restrict the deletion of their owner or have no owner at all.
 */
async function legacyDeletes(sql: Sql, subject: string, clientIds: string[]) {
  const [found] = await sql.query("SELECT to_regclass('public.advisor_workspaces') IS NOT NULL AS present");
  if (!found?.present) return [];
  const owner = scopedId('user', subject);
  const rows = await sql.query(`SELECT id::text AS id FROM advisor_workspaces WHERE owner_user_id=$1::uuid
    UNION SELECT id::text FROM dark_factory_workspaces WHERE owner_user_id=$1::uuid
    UNION SELECT split_part(id,':',1) FROM advisor_chat_threads WHERE owner_user_id=$1::uuid`, [owner]);
  const derived = clientIds.flatMap((id) => ['advisor', 'factory'].map((kind) => scopedId('resource', subject, kind, id.toLowerCase())));
  const ids = [...new Set([...rows.map((row) => String(row.id)), ...derived])];
  // Order matters: workspaces and organizations restrict the deletion of their owner.
  return [
    sql.query('DELETE FROM journey_events WHERE user_id=$1::uuid OR workspace_id=ANY($2::uuid[])', [owner, ids]),
    sql.query('DELETE FROM advisor_conversation_histories WHERE workspace_id=ANY($1::uuid[])', [ids]),
    sql.query('DELETE FROM advisor_workspace_snapshots WHERE id=ANY($1::uuid[])', [ids]),
    sql.query('DELETE FROM advisor_chat_threads WHERE owner_user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM dark_factory_events WHERE user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM dark_factory_workspaces WHERE owner_user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM advisor_workspaces WHERE owner_user_id=$1::uuid', [owner]),
    sql.query('DELETE FROM organizations WHERE created_by_user_id=$1::uuid', [owner]),
  ];
}

/** False until migration 0010 has run. Deletion and export must work without it. */
async function hasPrompts(sql: Sql) {
  const [found] = await sql.query("SELECT to_regclass('public.user_prompts') IS NOT NULL AS present");
  return Boolean(found?.present);
}

async function deleteRows(sql: Sql, subject: string, clientIds: string[], primary: boolean): Promise<void> {
  const owner = scopedId('user', subject);
  // Workspaces, conversations and events are removed with the user by their foreign keys.
  const queries = [...await legacyDeletes(sql, subject, clientIds), sql.query('DELETE FROM users WHERE id=$1::uuid', [owner])];
  // The consent history is kept as proof of agreement, stripped of the email address.
  if (primary) queries.push(sql.query('DELETE FROM user_api_keys WHERE user_id=$1::uuid', [owner]), sql.query('UPDATE terms_acceptances SET email=NULL, revoked_at=coalesce(revoked_at,now()) WHERE user_id=$1::uuid', [owner]));
  if (primary && await hasPrompts(sql)) queries.push(sql.query('DELETE FROM user_prompts WHERE user_id=$1::uuid', [owner]));
  await sql.transaction(queries);
  if (primary) clearPromptCache(subject);
}

export async function deleteAccountData(account: Account, options: DataRequestOptions): Promise<{ complete: boolean; appDataRemoved: boolean; results: StoreResult[] }> {
  // Memory goes first because its identifiers are read from the database.
  const results = [await deleteMemory(account.subject, options)];
  let appDataRemoved = false;
  try {
    const { found, overrideFailed } = await databases(options.databaseUrl);
    if (!found.some((target) => target.primary)) results.push({ store: APP_DATABASE, status: 'not configured' });
    let primaryFailed = false;
    for (const target of found) {
      try {
        await deleteRows(target.sql, account.subject, options.clientIds, target.primary);
        results.push({ store: target.label, status: 'deleted' });
      } catch {
        primaryFailed ||= target.primary;
        results.push({ store: target.label, status: 'failed' });
      }
    }
    appDataRemoved = !primaryFailed;
    if (overrideFailed) results.push({ store: OWN_DATABASE, status: 'failed' });
  } catch {
    results.push({ store: APP_DATABASE, status: 'failed' });
  }
  const complete = results.every((result) => result.status === 'deleted' || result.status === 'not configured');
  try {
    const sql = await database();
    if (sql) await sql.query('INSERT INTO data_deletion_requests(user_id,completed) VALUES ($1::uuid,$2)', [scopedId('user', account.subject), complete]);
  } catch (error) {
    console.error('Could not log the deletion request.', error instanceof Error ? error.message : '');
  }
  return { complete, appDataRemoved, results };
}

/**
 * Delete one advisor workspace with its chat, history and memory, from every database this request can reach.
 * Memory goes first: if it fails nothing else is removed, so the user can try again.
 * Returns false when memory saved with a Mem0 key we no longer have was left behind.
 */
export async function deleteWorkspaceData(subject: string, clientId: string, options: Omit<DataRequestOptions, 'clientIds'>): Promise<boolean> {
  const { found, overrideFailed } = await databases(options.databaseUrl);
  if (overrideFailed) throw new Error('The connected database could not be reached.');
  const owner = scopedId('user', subject);
  const memoryId = scopedId('resource', subject, 'memory', clientId);
  const sql = await database();
  const keyIds = sql ? (await sql.query('SELECT key_id FROM user_memory_scopes WHERE user_id=$1::uuid AND memory_user_id=$2', [owner, memoryId])).map((row) => String(row.key_id)) : [];
  // Demo memories are events on the workspace, so they go with it.
  const clients = !keyIds.length && await isDemoSession() ? [] : memoryClients(options.mem0ApiKey);
  for (const { id, mem0 } of clients) {
    // Never call deleteAll without a userId: an unfiltered call targets other people's memories.
    await mem0.deleteAll({ userId: memoryId });
    if (sql) await sql.query('DELETE FROM user_memory_scopes WHERE user_id=$1::uuid AND memory_user_id=$2 AND key_id=$3', [owner, memoryId, id]);
  }
  const workspaceId = scopedId('resource', subject, 'advisor', clientId);
  for (const target of found) {
    await target.sql.transaction([
      target.sql.query('DELETE FROM workspace_conversations WHERE workspace_id=$1::uuid AND owner_user_id=$2::uuid', [workspaceId, owner]),
      // Its events are removed by their foreign key.
      target.sql.query('DELETE FROM workspaces WHERE id=$1::uuid AND owner_user_id=$2::uuid', [workspaceId, owner]),
    ]);
  }
  return keyIds.every((keyId) => clients.some((client) => client.id === keyId));
}

async function exportMemory(subject: string, options: DataRequestOptions) {
  const memories = new Map<string, unknown>();
  const warnings: string[] = [];
  try {
    const { scopes, keyIds } = await memoryScopes(subject, options.clientIds);
    // A demo account records no Mem0 identity, so Mem0 is only called for one used before it became a demo.
    const clients = !keyIds.length && await isDemoSession() ? [] : memoryClients(options.mem0ApiKey);
    if (keyIds.some((keyId) => !clients.some((client) => client.id === keyId))) warnings.push('Memory saved with your own Mem0 key is missing. Enter that key in Settings and download again.');
    for (const { mem0 } of clients) {
      for (const userId of scopes) {
        for (let page = 1; ; page += 1) {
          const response = await mem0.getAll({ filters: { user_id: userId }, page, pageSize: 100 });
          for (const memory of response.results ?? []) memories.set(memory.id, memory);
          if (!response.next) break;
        }
      }
    }
  } catch { warnings.push('Some memory could not be read. Try again.'); }
  return { memories: [...memories.values()], warnings };
}

/** Everything the app holds about the account, for the right to know and to portability. */
export async function exportAccountData(account: Account, options: DataRequestOptions) {
  const owner = scopedId('user', account.subject);
  const stores: Record<string, unknown> = {};
  const { found, overrideFailed } = await databases(options.databaseUrl);
  const { memories, warnings } = await exportMemory(account.subject, options);
  const ownDatabaseWarning = 'Your own Neon database could not be read. Check its URL in Settings.';
  if (overrideFailed) warnings.push(ownDatabaseWarning);
  for (const target of found) {
    const { sql } = target;
    try {
      stores[target.label] = {
      users: await sql.query('SELECT * FROM users WHERE id=$1::uuid', [owner]),
      termsAcceptances: target.primary ? await sql.query('SELECT * FROM terms_acceptances WHERE user_id=$1::uuid', [owner]) : [],
      // Which keys are saved, but never the keys: the download is an unprotected file.
      savedApiKeys: target.primary ? await sql.query('SELECT connection, created_at, updated_at FROM user_api_keys WHERE user_id=$1::uuid', [owner]) : [],
      prompts: target.primary && await hasPrompts(sql) ? await sql.query('SELECT prompt_id, template, created_at, updated_at FROM user_prompts WHERE user_id=$1::uuid', [owner]) : [],
      workspaces: await sql.query('SELECT * FROM workspaces WHERE owner_user_id=$1::uuid', [owner]),
      conversations: await sql.query('SELECT * FROM workspace_conversations WHERE owner_user_id=$1::uuid', [owner]),
      workspaceEvents: await sql.query('SELECT event.* FROM workspace_events event JOIN workspaces w ON w.id=event.workspace_id WHERE w.owner_user_id=$1::uuid ORDER BY event.created_at', [owner]),
      };
    } catch (error) {
      if (target.primary) throw error;
      warnings.push(ownDatabaseWarning);
    }
  }
  return { exportedAt: new Date().toISOString(), account: { email: account.email, name: account.name, subject: account.subject }, stores, memories, warnings };
}
