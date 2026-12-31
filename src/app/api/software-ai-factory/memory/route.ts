// SPDX-License-Identifier: Apache-2.0
// /api/software-ai-factory/memory: recalls and saves factory memories.
import { NextRequest, NextResponse } from 'next/server';
import { recallMemory, rememberMemory } from '@/services/advisor-memory';
import type { DarkFactorySnapshot } from '@/types/dark-factory';
import { withSavedKeys } from '@/services/saved-keys';

async function getRequest(request: NextRequest) {
  const scope = request.nextUrl.searchParams.get('workspaceId') || '';
  const query = request.nextUrl.searchParams.get('query') || 'software factory decisions';
  return NextResponse.json({ memories: await recallMemory(scope, query, request.headers.get('x-mem0-api-key') || undefined, request.headers.get('x-mem0-project-id') || undefined) });
}
async function postRequest(request: NextRequest) {
  const body = await request.json().catch(() => null) as { workspaceId?: string; snapshot?: DarkFactorySnapshot } | null;
  if (!body?.workspaceId || !body.snapshot) return NextResponse.json({ saved: false }, { status: 400 });
  const saved = await rememberMemory(body.workspaceId, JSON.stringify({ outcome: body.snapshot.outcome, sponsor: body.snapshot.sponsor, constraints: body.snapshot.constraints, autonomy: body.snapshot.autonomy, successMeasure: body.snapshot.successMeasure }), 'software-factory', request.headers.get('x-mem0-api-key') || undefined, request.headers.get('x-mem0-project-id') || undefined);
  return NextResponse.json({ saved }, { status: saved ? 200 : 502 });
}

export const GET = withSavedKeys(getRequest);
export const POST = withSavedKeys(postRequest);
