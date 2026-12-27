// SPDX-License-Identifier: Apache-2.0
// Demo replacement for Mem0, stored in the application database.
import 'server-only';
import { accountScope } from '@/lib/account-scope';
import { database } from '@/services/workspace-snapshots';
import type { RetrievedMemoryInsight } from '@/types';
import { MEMORIES } from './scenario';

// Demo memories live in the application database instead of Mem0, as events on the workspace.
const workspaceIds = async (scope: string) => Promise.all((['advisor', 'factory'] as const).map(async (kind) => (await accountScope(kind, scope.toLowerCase())).id));

async function recall(scope: string): Promise<RetrievedMemoryInsight[]> {
  const sql = await database();
  const rows = sql && scope ? await sql.query("SELECT id, payload->>'text' AS text FROM workspace_events WHERE workspace_id=ANY($1::uuid[]) AND event_type='demo_memory' ORDER BY created_at DESC LIMIT 3", [await workspaceIds(scope)]) : [];
  return [...rows.map((row) => ({ id: String(row.id), text: String(row.text) })), ...MEMORIES.map((text, index) => ({ id: `demo-${index}`, text, score: 0.9 - index * 0.05 }))].slice(0, 5);
}

/** Mem0 would distil a saved portfolio into a sentence; do the same for the JSON the app sends. */
function sentence(content: string): string {
  try {
    const saved = JSON.parse(content) as { organization?: string; organizationName?: string; selectedCases?: string[]; outcome?: string };
    if (saved.selectedCases) return `Portfolio for ${saved.organization}: ${saved.selectedCases.slice(0, 5).join(', ')}.`;
    if (saved.outcome) return `Software factory outcome: ${saved.outcome}`;
  } catch { /* Already plain text. */ }
  return content.slice(0, 4000);
}

async function remember(scope: string, content: string): Promise<boolean> {
  const sql = await database();
  if (!sql || !scope || !content) return false;
  const rows = await sql.query(`INSERT INTO workspace_events(workspace_id,event_type,payload) SELECT w.id,'demo_memory',jsonb_build_object('text',$2::text) FROM workspaces w WHERE w.id=ANY($1::uuid[])
    AND NOT EXISTS (SELECT 1 FROM workspace_events e WHERE e.workspace_id=w.id AND e.event_type='demo_memory' AND e.payload->>'text'=$2::text) RETURNING id`, [await workspaceIds(scope), sentence(content)]);
  if (rows.length) return true;
  // Nothing inserted can also mean it is already remembered, however long ago.
  const known = await sql.query("SELECT 1 FROM workspace_events WHERE workspace_id=ANY($1::uuid[]) AND event_type='demo_memory' AND payload->>'text'=$2::text LIMIT 1", [await workspaceIds(scope), sentence(content)]);
  return known.length > 0;
}

export const demoRecall = (scope: string) => recall(scope).catch(() => [] as RetrievedMemoryInsight[]);
export const demoRemember = (scope: string, content: string) => remember(scope, content).catch(() => false);
