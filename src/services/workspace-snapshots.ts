// SPDX-License-Identifier: Apache-2.0
// All workspace and conversation database queries.
import 'server-only';
import { accountScope } from '@/lib/account-scope';
import { neon } from '@neondatabase/serverless';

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
  const { id, owner } = await accountScope(kind, clientId.toLowerCase());
  const sql = await database(overrideUrl);
  if (!sql) return null;
  const rows = await sql.query('SELECT snapshot FROM workspaces WHERE id=$1::uuid AND owner_user_id=$2::uuid', [id, owner]);
  const snapshot = (rows[0]?.snapshot as Record<string, unknown> | undefined) ?? null;
  // Workspaces saved before the dashboard listed them have no clientId. Add it when one is opened.
  if (snapshot && kind === 'advisor' && !snapshot.clientId) {
    await sql.query("UPDATE workspaces SET snapshot=snapshot||jsonb_build_object('clientId',$3::text) WHERE id=$1::uuid AND owner_user_id=$2::uuid", [id, owner, clientId.toLowerCase()]).catch(() => undefined);
  }
  return snapshot;
}

/** List the account's advisor workspaces. The row ID is a one-way hash, so only those that store their clientId can be opened. */
export async function listWorkspaces(overrideUrl?: string): Promise<{ id: string; name: string; industry: string; tailored: boolean; updatedAt: string }[]> {
  const { owner } = await accountScope('advisor', '');
  const sql = await database(overrideUrl);
  if (!sql) return [];
  const rows = await sql.query(`SELECT snapshot->>'clientId' AS id, snapshot->'advisor'->>'orgName' AS name, snapshot->'advisor'->>'industry' AS industry,
      snapshot->'advisor'->>'recommendationStatus' AS status, updated_at
    FROM workspaces WHERE owner_user_id=$1::uuid AND kind='advisor' AND snapshot->>'clientId' IS NOT NULL ORDER BY updated_at DESC LIMIT 100`, [owner]);
  return rows.map((row) => ({ id: row.id, name: row.name || 'Untitled workspace', industry: row.industry || 'Generic', tailored: row.status === 'ready', updatedAt: new Date(row.updated_at).toISOString() }));
}

/** The journey step and any finished AI run that a snapshot shows, for the event history. */
function snapshotEvents(kind: WorkspaceKind, snapshot: Record<string, unknown>) {
  if (kind === 'factory') {
    return { step: { step: snapshot.currentStep ?? 1 }, run: snapshot.charterAssessment ? { type: 'charter_assessed', result: snapshot.charterAssessment } : null };
  }
  const advisor = (snapshot.advisor ?? {}) as Record<string, unknown>;
  return {
    step: { step: advisor.journeyStep ?? 1, completed: advisor.journeyCompleted ?? false },
    run: advisor.recommendationStatus === 'ready' ? { type: 'recommendation_generated', result: [advisor.useCases ?? [], advisor.recommendationNarrative ?? ''] } : null,
  };
}

/** Save a snapshot under the authenticated account owner and record what changed in its history. */
export async function writeWorkspace(clientId: string, kind: WorkspaceKind, snapshot: Record<string, unknown>, overrideUrl?: string): Promise<void> {
  const { id, owner, subject } = await accountScope(kind, clientId.toLowerCase());
  const sql = await database(overrideUrl);
  if (!sql) throw new Error('Database is not configured.');
  const data = JSON.stringify(kind === 'advisor' ? { ...snapshot, clientId: clientId.toLowerCase() } : snapshot);
  const { step, run } = snapshotEvents(kind, snapshot);
  const queries = [
    sql.query('INSERT INTO users(id,auth_subject) VALUES ($1::uuid,$2) ON CONFLICT (id) DO NOTHING', [owner, subject]),
    sql.query('INSERT INTO workspaces(id,owner_user_id,kind,snapshot) VALUES ($1::uuid,$2::uuid,$3,$4::jsonb) ON CONFLICT (id) DO UPDATE SET snapshot=EXCLUDED.snapshot, updated_at=now()', [id, owner, kind, data]),
    sql.query(`INSERT INTO workspace_events(workspace_id,event_type,payload) SELECT $1::uuid,'journey_step_changed',$2::jsonb
      WHERE (SELECT payload->'step' FROM workspace_events WHERE workspace_id=$1::uuid AND event_type='journey_step_changed' ORDER BY created_at DESC LIMIT 1) IS DISTINCT FROM $2::jsonb->'step'`, [id, JSON.stringify(step)]),
  ];
  // The ID is derived from the result, so saving the same run again adds nothing. jsonb gives its keys a stable order.
  if (run) queries.push(sql.query(`INSERT INTO workspace_events(id,workspace_id,event_type,payload)
    VALUES (md5($1::text||':'||$2::text||':'||md5($3::jsonb::text))::uuid,$1::uuid,$2::text,jsonb_build_object('snapshot',$4::jsonb)) ON CONFLICT (id) DO NOTHING`, [id, run.type, JSON.stringify(run.result), data]));
  await sql.transaction(queries);
}

/** Read conversation history from the account-derived workspace identity. */
export async function readConversationHistory(clientId: string, kind: WorkspaceKind, overrideUrl?: string): Promise<unknown | null> {
  const { id, owner } = await accountScope(kind, clientId.toLowerCase());
  const sql = await database(overrideUrl);
  if (!sql) return null;
  const rows = await sql.query('SELECT history FROM workspace_conversations WHERE workspace_id=$1::uuid AND owner_user_id=$2::uuid', [id, owner]);
  return rows[0]?.history ?? null;
}

/** Replace the workspace's conversation history. */
export async function writeConversationHistory(clientId: string, kind: WorkspaceKind, history: unknown, overrideUrl?: string): Promise<void> {
  const { id, owner, subject } = await accountScope(kind, clientId.toLowerCase());
  const sql = await database(overrideUrl);
  if (!sql) throw new Error('Database is not configured.');
  await sql.transaction([
    sql.query('INSERT INTO users(id,auth_subject) VALUES ($1::uuid,$2) ON CONFLICT (id) DO NOTHING', [owner, subject]),
    sql.query('INSERT INTO workspace_conversations(workspace_id,owner_user_id,kind,history) VALUES ($1::uuid,$2::uuid,$3,$4::jsonb) ON CONFLICT (workspace_id) DO UPDATE SET history=EXCLUDED.history, updated_at=now()', [id, owner, kind, JSON.stringify(history)]),
  ]);
}
