// SPDX-License-Identifier: Apache-2.0
// /api/advisor/memory: Mem0 status (GET), workspace memories (POST) and saving a portfolio (PUT).
import { NextRequest, NextResponse } from 'next/server';
import { listWorkspaceMemory, memoryProjectStatus, rememberMemory } from '@/services/advisor-memory';
import { withSavedKeys } from '@/services/saved-keys';

export const runtime = 'nodejs';

async function getRequest(request: NextRequest) {
  const status = await memoryProjectStatus(request.headers.get('x-mem0-api-key') || undefined, request.headers.get('x-mem0-project-id') || undefined);
  return NextResponse.json({ status });
}

async function postRequest(request: NextRequest) {
  const body = await request.json().catch(() => null) as { workspaceId?: unknown } | null;
  const workspaceId = typeof body?.workspaceId === 'string' ? body.workspaceId.trim().slice(0, 100) : '';
  if (!workspaceId) return NextResponse.json({ error: 'Workspace ID is required.' }, { status: 400 });
  const result = await listWorkspaceMemory(workspaceId, request.headers.get('x-mem0-api-key') || undefined, request.headers.get('x-mem0-project-id') || undefined);
  return NextResponse.json(result);
}

async function putRequest(request: NextRequest) {
  const body = await request.json().catch(() => null) as { workspaceId?: unknown; portfolio?: { organization?: unknown; industry?: unknown; priorities?: unknown; constraints?: unknown; selectedCases?: unknown } } | null;
  const workspaceId = typeof body?.workspaceId === 'string' ? body.workspaceId.trim().slice(0, 100) : '';
  const portfolio = body?.portfolio;
  if (!workspaceId || !portfolio || !Array.isArray(portfolio.selectedCases) || portfolio.selectedCases.length === 0) {
    return NextResponse.json({ error: 'A saved portfolio is required.' }, { status: 400 });
  }
  const content = JSON.stringify({
    organization: typeof portfolio.organization === 'string' ? portfolio.organization.slice(0, 200) : '',
    industry: typeof portfolio.industry === 'string' ? portfolio.industry.slice(0, 100) : '',
    priorities: typeof portfolio.priorities === 'string' ? portfolio.priorities.slice(0, 1000) : '',
    constraints: typeof portfolio.constraints === 'string' ? portfolio.constraints.slice(0, 1000) : '',
    selectedCases: portfolio.selectedCases.filter((item): item is string => typeof item === 'string').slice(0, 12).map((item) => item.slice(0, 200)),
  });
  const saved = await rememberMemory(workspaceId, content, 'advisor', request.headers.get('x-mem0-api-key') || undefined, request.headers.get('x-mem0-project-id') || undefined);
  return NextResponse.json({ saved }, { status: saved ? 200 : 502 });
}

export const GET = withSavedKeys(getRequest);
export const POST = withSavedKeys(postRequest);
export const PUT = withSavedKeys(putRequest);
