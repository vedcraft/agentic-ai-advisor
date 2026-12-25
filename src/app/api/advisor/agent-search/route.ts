import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rankAgentsSemantically } from '@/services/typesafe-opportunities';
import { getTypeSafeApiKey } from '@/services/request-ai-keys';
import { observeRequest } from '@/services/observability';

export const runtime = 'nodejs';
const bodySchema = z.object({ query: z.string().min(2).max(500), agents: z.array(z.object({ id: z.string(), name: z.string(), description: z.string(), department: z.string(), capabilities: z.array(z.string()) })).max(100) });
async function handlePost(request: NextRequest) {
  const apiKey = getTypeSafeApiKey(request);
  if (!apiKey) return NextResponse.json({ success: false, error: 'Contextual guidance needs a TypeSafe API key in AI settings.' }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, error: 'Invalid agent search' }, { status: 400 });
  try { return NextResponse.json({ success: true, ids: await rankAgentsSemantically(parsed.data.query, parsed.data.agents, apiKey) }); }
  catch { return NextResponse.json({ success: false, error: 'Jev could not rank agents' }, { status: 502 }); }
}
export async function POST(request: NextRequest) { return observeRequest(request.headers, 'advisor.agent_search', { 'gen_ai.provider.name': 'typesafe' }, () => handlePost(request)); }
