// SPDX-License-Identifier: Apache-2.0
// /api/advisor/agent-search: ranks agent platform entries against a query with the decision model.
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rankAgentsSemantically } from '@/services/typesafe-opportunities';
import { getDecisionModelConfig } from '@/services/decision-model';
import { observeRequest } from '@/services/observability';
import { withSavedKeys } from '@/services/saved-keys';

export const runtime = 'nodejs';
const bodySchema = z.object({ query: z.string().min(2).max(500), agents: z.array(z.object({ id: z.string(), name: z.string(), description: z.string(), department: z.string(), capabilities: z.array(z.string()) })).max(100) });
async function handlePost(request: NextRequest) {
  const decision = getDecisionModelConfig(request.headers);
  if (!decision.apiKey) return NextResponse.json({ success: false, error: 'Contextual guidance needs a decision model key in AI settings.' }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, error: 'Invalid agent search' }, { status: 400 });
  try { return NextResponse.json({ success: true, ids: await rankAgentsSemantically(parsed.data.query, parsed.data.agents, decision) }); }
  catch { return NextResponse.json({ success: false, error: 'The decision model could not rank agents' }, { status: 502 }); }
}
async function postRequest(request: NextRequest) { return observeRequest(request.headers, 'advisor.agent_search', { 'gen_ai.provider.name': getDecisionModelConfig(request.headers).provider }, () => handlePost(request)); }

export const POST = withSavedKeys(postRequest);
