import { NextRequest, NextResponse } from 'next/server';
import { databaseEnabled, readWorkspace, writeWorkspace, type WorkspaceKind } from '@/services/workspace-snapshots';

export const runtime = 'nodejs';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const kind = (value: string | null): WorkspaceKind | null => value === 'advisor' || value === 'factory' ? value : null;

export async function GET(request: NextRequest, { params }: { params: Promise<{ workspaceId: string }> }) {
  const databaseUrl = request.headers.get('x-neon-database-url') || undefined;
  if (!databaseEnabled(databaseUrl)) return NextResponse.json({ available: false }, { status: 503 });
  const { workspaceId } = await params;
  const workspaceKind = kind(request.nextUrl.searchParams.get('kind'));
  if (!uuidPattern.test(workspaceId) || !workspaceKind) return NextResponse.json({ error: 'Invalid workspace.' }, { status: 400 });
  try {
    const snapshot = await readWorkspace(workspaceId, workspaceKind, databaseUrl);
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
