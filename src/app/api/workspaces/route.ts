// SPDX-License-Identifier: Apache-2.0
// /api/workspaces: lists the account's saved advisor workspaces.
import { NextRequest, NextResponse } from 'next/server';
import { databaseEnabled, listWorkspaces } from '@/services/workspace-snapshots';

export const runtime = 'nodejs';

/** List the signed-in account's saved advisor workspaces, newest first. */
export async function GET(request: NextRequest) {
  const databaseUrl = request.headers.get('x-neon-database-url') || undefined;
  if (!databaseEnabled(databaseUrl)) return NextResponse.json({ available: false }, { status: 503 });
  try {
    return NextResponse.json({ workspaces: await listWorkspaces(databaseUrl) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Workspace storage is unavailable.' }, { status: 503 });
  }
}
