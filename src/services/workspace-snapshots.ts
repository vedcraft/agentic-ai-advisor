import 'server-only';
import { accountScope } from '@/lib/account-scope';
import { neon } from '@neondatabase/serverless';
import { readNormalizedWorkspace, writeNormalizedFactoryWorkspace, writeNormalizedWorkspace } from './normalized-workspace';
import { readAdvisorConversations, readFactoryConversation } from './conversation-history';

export type WorkspaceKind = 'advisor' | 'factory';

/** Report whether either the deployment or current request has a database URL. */
export function databaseEnabled(overrideUrl?: string): boolean {
  return Boolean(overrideUrl?.trim() || process.env.DATABASE_URL?.trim());
}

export async function database(overrideUrl?: string) {
  const url = overrideUrl?.trim() || process.env.DATABASE_URL?.trim();
  if (!url) return null;
  if (overrideUrl) {
    const parsed = new URL(url);
    if (!['postgres:', 'postgresql:'].includes(parsed.protocol) || !parsed.hostname.endsWith('.neon.tech') || parsed.searchParams.get('sslmode') === 'disable') throw new Error('Use a Neon Postgres URL with TLS.');
  }
  return neon(url);
}

/** Resolve a client workspace ID inside the current account before reading it. */
export async function readWorkspace(clientId: string, kind: WorkspaceKind, overrideUrl?: string): Promise<Record<string, unknown> | null> {
  const { id, owner, subject } = await accountScope(kind, clientId.toLowerCase());
  const sql = await database(overrideUrl);
  if (!sql) return null;
  const rows = await sql.query('SELECT snapshot FROM advisor_workspace_snapshots WHERE id = $1::uuid AND kind = $2 LIMIT 1', [id, kind]);
  const snapshot = (rows[0]?.snapshot as Record<string, unknown> | undefined) ?? null;
  if (!snapshot) return null;
  if (kind === 'factory') {
    const normalized = await sql.query('SELECT snapshot FROM dark_factory_workspaces WHERE id=$1::uuid', [id]);
    if (normalized.length) return normalized[0].snapshot as Record<string, unknown>;
    await writeNormalizedFactoryWorkspace(sql, id, snapshot, owner, subject);
    return snapshot;
  }
  const normalized = await readNormalizedWorkspace(sql, id, snapshot);
  if (normalized) return normalized;
  await writeNormalizedWorkspace(sql, id, snapshot, owner, subject);
  return snapshot;
}

/** Save a snapshot and its normalized rows under the authenticated account owner. */
export async function writeWorkspace(clientId: string, kind: WorkspaceKind, snapshot: Record<string, unknown>, overrideUrl?: string): Promise<void> {
  const { id, owner, subject } = await accountScope(kind, clientId.toLowerCase());
  const sql = await database(overrideUrl);
  if (!sql) throw new Error('Database is not configured.');
  if (kind === 'advisor') {
    await writeNormalizedWorkspace(sql, id, snapshot, owner, subject);
    return;
  }
  await writeNormalizedFactoryWorkspace(sql, id, snapshot, owner, subject);
}

/** Read conversation history from the account-derived workspace identity. */
export async function readConversationHistory(clientId: string, kind: WorkspaceKind, overrideUrl?: string): Promise<unknown | null> {
  const { id } = await accountScope(kind, clientId.toLowerCase());
  const sql = await database(overrideUrl);
  if (!sql) return null;
  const rows = await sql.query('SELECT history FROM advisor_conversation_histories WHERE workspace_id = $1::uuid AND kind = $2 LIMIT 1', [id, kind]);
  return rows[0]?.history ?? null;
}

/** Replace the scoped history and normalized chat turns as one transaction. */
export async function writeConversationHistory(clientId: string, kind: WorkspaceKind, history: unknown, overrideUrl?: string): Promise<void> {
  const { id, owner, subject } = await accountScope(kind, clientId.toLowerCase());
  const sql = await database(overrideUrl);
  if (!sql) throw new Error('Database is not configured.');
  const threads = kind === 'advisor' ? (readAdvisorConversations(history)?.threads ?? []) : [{ id: 'factory', title: 'Software Factory', messages: readFactoryConversation(history) }];
  const queries = [
    sql.query(`INSERT INTO users(id,auth_subject) VALUES ($1::uuid,$2) ON CONFLICT (id) DO NOTHING`, [owner, subject]),
    sql.query(`DELETE FROM advisor_chat_threads WHERE owner_user_id=$1::uuid AND experience=$2 AND starts_with(id,$3)`, [owner, kind, id + ':']),
  ];
  for (const thread of threads) {
    const threadId = `${id}:${thread.id}`.slice(0, 200);
    queries.push(sql.query(`INSERT INTO advisor_chat_threads(id,owner_user_id,experience,title) VALUES ($1,$2::uuid,$3,$4)`, [threadId, owner, kind, thread.title.slice(0, 200)]));
    for (let index = 0; index < thread.messages.length; index++) {
      const message = thread.messages[index];
      if (message.role !== 'user') continue;
      const answer = thread.messages[index + 1]?.role === 'assistant' ? thread.messages[index + 1].content : '';
      queries.push(sql.query(`INSERT INTO advisor_chat_turns(thread_id,client_turn_id,question,answer) VALUES ($1,$2,$3,$4)`, [threadId, `${thread.id}:${index}`, message.content, answer]));
    }
  }
  queries.push(sql.query('INSERT INTO advisor_conversation_histories (workspace_id, kind, history) VALUES ($1::uuid, $2, $3::jsonb) ON CONFLICT (workspace_id, kind) DO UPDATE SET history = EXCLUDED.history, updated_at = now()', [id, kind, JSON.stringify(history)]));
  await sql.transaction(queries);
}
