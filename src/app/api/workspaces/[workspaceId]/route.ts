// SPDX-License-Identifier: Apache-2.0
// /api/workspaces/[workspaceId]: loads and saves one advisor or factory snapshot.
import { isDeepStrictEqual } from 'node:util';
import { NextRequest, NextResponse } from 'next/server';
import { useAdvisorStore } from '@/store/advisor-store';
import { DEFAULT_DARK_FACTORY_SNAPSHOT } from '@/store/dark-factory-store';
import { databaseEnabled, readWorkspace, writeWorkspace, type WorkspaceKind } from '@/services/workspace-snapshots';
import { isDemoSession } from '@/services/demo/session';
import { advisorSnapshot, factorySnapshot } from '@/services/demo/scenario';

export const runtime = 'nodejs';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const kind = (value: string | null): WorkspaceKind | null => value === 'advisor' || value === 'factory' ? value : null;

// Fields a user can edit. They decide whether a saved workspace is still at its defaults.
const ADVISOR_FIELDS = ['orgName', 'organizationContext', 'industry', 'goalsText', 'automateText', 'constraintText', 'assumptions', 'maturityLevels', 'stackChoices', 'extraFrameworks', 'sandboxChoice', 'adrChoices', 'useCases', 'planIncluded', 'recommendationStatus'] as const;
const FACTORY_FIELDS = ['organizationName', 'outcome', 'sponsor', 'scope', 'autonomy', 'constraints', 'successMeasure', 'selectedUseCase'] as const;

/** Nothing the user can edit has moved off the app's defaults. */
function untouched(snapshot: Record<string, unknown>, workspaceKind: WorkspaceKind) {
  const [saved, defaults, fields] = workspaceKind === 'advisor'
    ? [snapshot.advisor, useAdvisorStore.getInitialState(), ADVISOR_FIELDS] as const
    : [snapshot, DEFAULT_DARK_FACTORY_SNAPSHOT, FACTORY_FIELDS] as const;
  // Compared as JSON values: the database does not keep key order.
  return fields.every((field) => {
    let value = (saved as Record<string, unknown> | undefined)?.[field];
    // Workspaces saved before the sandbox catalog have no choice.
    if (field === 'sandboxChoice') value ??= '';
    if (field === 'extraFrameworks') value ??= [];
    const initial = JSON.parse(JSON.stringify((defaults as unknown as Record<string, unknown>)[field]));
    // Workspaces saved before newer ADRs were added hold a shorter list.
    return isDeepStrictEqual(value, field === 'adrChoices' && Array.isArray(value) ? initial.slice(0, value.length) : initial);
  });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ workspaceId: string }> }) {
  const databaseUrl = request.headers.get('x-neon-database-url') || undefined;
  if (!databaseEnabled(databaseUrl)) return NextResponse.json({ available: false }, { status: 503 });
  const { workspaceId } = await params;
  const workspaceKind = kind(request.nextUrl.searchParams.get('kind'));
  if (!uuidPattern.test(workspaceId) || !workspaceKind) return NextResponse.json({ error: 'Invalid workspace.' }, { status: 400 });
  try {
    const snapshot = await readWorkspace(workspaceId, workspaceKind, databaseUrl);
    if (snapshot && !untouched(snapshot, workspaceKind)) return NextResponse.json({ snapshot });
    // A demo account's new or untouched workspace starts with the demo scenario.
    if (await isDemoSession()) return NextResponse.json({ seeded: true, snapshot: workspaceKind === 'advisor' ? { advisor: advisorSnapshot() } : factorySnapshot() });
    return snapshot ? NextResponse.json({ snapshot }) : NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Workspace storage is unavailable.' }, { status: 503 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ workspaceId: string }> }) {
  const databaseUrl = request.headers.get('x-neon-database-url') || undefined;
  if (!databaseEnabled(databaseUrl)) return NextResponse.json({ available: false }, { status: 503 });
  const { workspaceId } = await params;
  const workspaceKind = kind(request.nextUrl.searchParams.get('kind'));
  if (!uuidPattern.test(workspaceId) || !workspaceKind) return NextResponse.json({ error: 'Invalid workspace.' }, { status: 400 });
  const body = await request.json().catch(() => null) as { snapshot?: unknown } | null;
  if (!body?.snapshot || typeof body.snapshot !== 'object' || Array.isArray(body.snapshot)) return NextResponse.json({ error: 'Invalid snapshot.' }, { status: 400 });
  try {
    await writeWorkspace(workspaceId, workspaceKind, body.snapshot as Record<string, unknown>, databaseUrl);
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: 'Workspace storage is unavailable.' }, { status: 503 });
  }
}
