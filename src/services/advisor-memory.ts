// SPDX-License-Identifier: Apache-2.0
// Mem0 memory: status, recall and save, scoped to the signed-in account.
import 'server-only';
import { accountScope } from '@/lib/account-scope';
import { MemoryClient } from 'mem0ai';
import { recordMemoryScope } from './account-data';
import { isDemo } from './demo/context';
import { demoRecall, demoRemember } from './demo/memory';
import type { RetrievedMemoryInsight } from '@/types';

const APP_ID = 'agentic-ai-advisor';

type MemoryRecallResult = { status: 'ready' | 'disabled' | 'unavailable' | 'project-mismatch'; insights: RetrievedMemoryInsight[] };

function client(overrideKey?: string): MemoryClient | null {
  const apiKey = overrideKey?.trim() || process.env.MEM0_API_KEY?.trim();
  return apiKey ? new MemoryClient({ apiKey, host: process.env.MEM0_BASE_URL?.trim() || undefined }) : null;
}

/** Resolve the Mem0 identity for a workspace and register it so account deletion can reach it. */
async function memoryUserId(scope: string, overrideKey: string | undefined, required = false): Promise<string> {
  const { id, owner } = await accountScope('memory', scope);
  try {
    await recordMemoryScope(owner, id, overrideKey);
  } catch (error) {
    // Writes are blocked: we do not store what we could not later delete. Reads carry on.
    if (required) throw error;
  }
  return id;
}

const projectChecks = new Map<string, Promise<MemoryRecallResult['status']>>();
async function projectStatus(overrideKey?: string, overrideProjectId?: string): Promise<MemoryRecallResult['status']> {
  if (isDemo()) return 'ready';
  const apiKey = overrideKey?.trim() || process.env.MEM0_API_KEY?.trim();
  if (!apiKey) return 'disabled';
  const expected = overrideProjectId?.trim() || process.env.MEM0_PROJECT_ID?.trim();
  if (!expected) return 'ready';
  const host = (process.env.MEM0_BASE_URL?.trim() || 'https://api.mem0.ai').replace(/\/$/, '');
  const cacheKey = [host, apiKey, expected].join('\0');
  let check = projectChecks.get(cacheKey);
  if (!check) {
    check = fetch(host + '/v1/ping/', { headers: { Authorization: 'Token ' + apiKey }, signal: AbortSignal.timeout(10_000) })
      .then(async (response) => {
        if (!response.ok) return 'unavailable' as const;
        const body = await response.json() as { project_id?: string; projectId?: string };
        const actual = body.project_id || body.projectId;
        return actual ? actual === expected ? 'ready' as const : 'project-mismatch' as const : 'unavailable' as const;
      }).catch(() => 'unavailable' as const);
    projectChecks.set(cacheKey, check);
    void check.then((status) => { if (status === 'unavailable') projectChecks.delete(cacheKey); });
  }
  return check;
}

export async function memoryProjectStatus(overrideKey?: string, overrideProjectId?: string): Promise<MemoryRecallResult['status']> {
  return projectStatus(overrideKey, overrideProjectId);
}

function normalize(response: { results?: Array<{ id: string; memory?: string; data?: { memory?: string } | null; score?: number }> }): RetrievedMemoryInsight[] {
  return (response.results ?? []).map((item) => ({
    id: item.id,
    text: item.memory ?? item.data?.memory ?? '',
    ...(typeof item.score === 'number' ? { score: item.score } : {}),
  })).filter((item) => Boolean(item.text.trim())).slice(0, 5);
}

export async function listWorkspaceMemory(scope: string, overrideKey?: string, overrideProjectId?: string): Promise<MemoryRecallResult> {
  if (isDemo()) return { status: 'ready', insights: await demoRecall(scope) };
  const status = await projectStatus(overrideKey, overrideProjectId);
  if (status !== 'ready') return { status, insights: [] };
  const mem0 = client(overrideKey);
  if (!mem0) return { status: 'disabled', insights: [] };
  if (!scope) return { status: 'ready', insights: [] };
  try {
    // Mem0 attributes facts extracted from user messages to user_id; agent_id is null.
    const response = await mem0.getAll({ filters: { user_id: await memoryUserId(scope, overrideKey), app_id: APP_ID }, pageSize: 5, latestOnly: true });
    return { status: 'ready', insights: normalize(response) };
  } catch {
    return { status: 'unavailable', insights: [] };
  }
}

export async function recallMemory(scope: string, query: string, overrideKey?: string, overrideProjectId?: string, fallbackToRecent = true): Promise<RetrievedMemoryInsight[]> {
  if (isDemo()) return demoRecall(scope);
  if (await projectStatus(overrideKey, overrideProjectId) !== 'ready') return [];
  const mem0 = client(overrideKey);
  if (!mem0 || !scope || !query) return [];
  try {
    const response = await mem0.search(query, {
      // Keep the same entity scope as getAll so user-authored facts remain visible.
      filters: { user_id: await memoryUserId(scope, overrideKey), app_id: APP_ID },
      topK: 5,
      latestOnly: true,
    });
    const insights = normalize(response);
    if (insights.length) return insights;
    return fallbackToRecent ? (await listWorkspaceMemory(scope, overrideKey, overrideProjectId)).insights : [];
  } catch {
    return fallbackToRecent ? (await listWorkspaceMemory(scope, overrideKey, overrideProjectId)).insights : [];
  }
}

export async function rememberMemory(scope: string, content: string, agentId = 'advisor', overrideKey?: string, overrideProjectId?: string, infer = true): Promise<boolean> {
  if (isDemo()) return demoRemember(scope, content);
  if (await projectStatus(overrideKey, overrideProjectId) !== 'ready') return false;
  const mem0 = client(overrideKey);
  if (!mem0 || !scope || !content) return false;
  try {
    await mem0.add([{ role: 'user', content }], { userId: await memoryUserId(scope, overrideKey, true), agentId, appId: APP_ID, infer });
    return true;
  } catch { return false; }
}

// Organizational context for software delivery: its own Mem0 identity, apart from workspace memories.
const ORG_CONTEXT = 'software-development-context';
type OrgContext = { status: MemoryRecallResult['status'] | 'demo'; entries: { id: string; text: string }[] };

export async function listOrgContext(overrideKey?: string, overrideProjectId?: string): Promise<OrgContext> {
  if (isDemo()) return { status: 'demo', entries: [] };
  const status = await projectStatus(overrideKey, overrideProjectId);
  const mem0 = status === 'ready' ? client(overrideKey) : null;
  if (!mem0) return { status, entries: [] };
  try {
    // ponytail: first 100 entries only; page through getAll if an account ever stores more.
    const response = await mem0.getAll({ filters: { user_id: await memoryUserId(ORG_CONTEXT, overrideKey), app_id: APP_ID }, pageSize: 100, latestOnly: true });
    return { status, entries: (response.results ?? []).map((item) => ({ id: item.id, text: item.memory ?? item.data?.memory ?? '' })).filter((item) => item.text.trim()) };
  } catch {
    return { status: 'unavailable', entries: [] };
  }
}

/** Saved word for word: Mem0 must not rephrase a policy. */
export const addOrgContext = (text: string, overrideKey?: string, overrideProjectId?: string) =>
  isDemo() ? Promise.resolve(false) : rememberMemory(ORG_CONTEXT, text, 'org-context', overrideKey, overrideProjectId, false);

export async function deleteOrgContext(id: string, overrideKey?: string, overrideProjectId?: string): Promise<boolean> {
  // The server's Mem0 key is shared by all accounts, so only an ID from this account's own list may be deleted.
  const { entries } = await listOrgContext(overrideKey, overrideProjectId);
  const mem0 = client(overrideKey);
  if (!mem0 || !entries.some((entry) => entry.id === id)) return false;
  try { await mem0.delete(id); return true; } catch { return false; }
}

export async function recallOrgContext(query: string, overrideKey?: string, overrideProjectId?: string): Promise<string[]> {
  if (isDemo()) return [];
  return (await recallMemory(ORG_CONTEXT, query, overrideKey, overrideProjectId)).map((item) => item.text);
}
