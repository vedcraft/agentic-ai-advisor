// SPDX-License-Identifier: Apache-2.0
// /api/advisor/architecture-fit: scores the selected architecture options against priorities and constraints.
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { evaluateArchitectureFit } from '@/services/typesafe-opportunities';
import { getDecisionModelConfig } from '@/services/decision-model';
import { observeRequest } from '@/services/observability';
import { withSavedKeys } from '@/services/saved-keys';

export const runtime = 'nodejs';
const bodySchema = z.object({ priorities: z.string().max(5000), constraints: z.string().max(5000), selections: z.array(z.object({ layerNum: z.string(), optionId: z.string() })).max(30) });
async function handlePost(request: NextRequest) {
  const decision = getDecisionModelConfig(request.headers);
  if (!decision.apiKey) return NextResponse.json({ success: false, error: 'Contextual guidance needs a decision model key in AI settings.' }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, error: 'Invalid architecture selection' }, { status: 400 });
  try { const result = await evaluateArchitectureFit(parsed.data, decision); return NextResponse.json({ success: true, data: result.fit, trace: result.trace, call: result.call }); }
  catch { return NextResponse.json({ success: false, error: 'The decision model could not evaluate architecture fit' }, { status: 502 }); }
}
async function postRequest(request: NextRequest) { return observeRequest(request.headers, 'advisor.architecture_fit', { 'gen_ai.provider.name': getDecisionModelConfig(request.headers).provider }, () => handlePost(request)); }

export const POST = withSavedKeys(postRequest);
