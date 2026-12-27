// SPDX-License-Identifier: Apache-2.0
// /api/workspaces/[workspaceId]/chat: loads and saves a workspace's chat history.
import { NextRequest, NextResponse } from 'next/server';
import { databaseEnabled, readConversationHistory, writeConversationHistory, type WorkspaceKind } from '@/services/workspace-snapshots';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const kind = (value: string | null): WorkspaceKind | null => value === 'advisor' || value === 'factory' ? value : null;

export async function GET(request: NextRequest, { params }: { params: Promise<{ workspaceId: string }> }) {
  const databaseUrl = request.headers.get('x-neon-database-url') || undefined;
  if (!databaseEnabled(databaseUrl)) return NextResponse.json({ available: false }, { status: 503 });
  const { workspaceId } = await params;
  const chatKind = kind(request.nextUrl.searchParams.get('kind'));
  if (!uuidPattern.test(workspaceId) || !chatKind) return NextResponse.json({ error: 'Invalid workspace.' }, { status: 400 });
  try {
    const history = await readConversationHistory(workspaceId, chatKind, databaseUrl);
    return history === null ? NextResponse.json({ error: 'Conversation not found.' }, { status: 404 }) : NextResponse.json({ history });
  } catch {
    return NextResponse.json({ error: 'Conversation storage is unavailable.' }, { status: 503 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ workspaceId: string }> }) {
  const databaseUrl = request.headers.get('x-neon-database-url') || undefined;
  if (!databaseEnabled(databaseUrl)) return NextResponse.json({ available: false }, { status: 503 });
  const { workspaceId } = await params;
  const chatKind = kind(request.nextUrl.searchParams.get('kind'));
  if (!uuidPattern.test(workspaceId) || !chatKind) return NextResponse.json({ error: 'Invalid workspace.' }, { status: 400 });
  const raw = await request.text();
  if (raw.length > 2_000_000) return NextResponse.json({ error: 'Conversation is too large.' }, { status: 413 });
  let body: { history?: unknown };
  try { body = JSON.parse(raw) as { history?: unknown }; }
  catch { return NextResponse.json({ error: 'Invalid conversation.' }, { status: 400 }); }
  const history = body.history;
  if (!history || typeof history !== 'object' || Array.isArray(history)) return NextResponse.json({ error: 'Invalid conversation.' }, { status: 400 });
  try {
    await writeConversationHistory(workspaceId, chatKind, history, databaseUrl);
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: 'Conversation storage is unavailable.' }, { status: 503 });
  }
}
