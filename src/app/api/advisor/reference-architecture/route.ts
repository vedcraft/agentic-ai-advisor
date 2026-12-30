// SPDX-License-Identifier: Apache-2.0
// /api/advisor/reference-architecture: decision model advice for the 14-layer architecture.
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { recommendReferenceArchitecture } from '@/services/typesafe-opportunities';
import { getDecisionModelConfig } from '@/services/decision-model';
import { observeRequest } from '@/services/observability';
import { withSavedKeys } from '@/services/saved-keys';

export const runtime = 'nodejs';

const bodySchema = z.object({
  organization: z.object({ name: z.string().max(300), industry: z.string().max(300), context: z.string().max(5000) }),
  priorities: z.string().max(5000), constraints: z.string().max(5000), maturityLevels: z.array(z.number().int().min(0).max(4)).max(11),
  useCases: z.array(z.object({ title: z.string().max(500), dept: z.string().max(300), opportunity: z.string().max(3000) })).max(20),
  adrChoices: z.array(z.number().int().min(-1).max(20)).max(100), stackChoices: z.array(z.number().int().min(-1).max(20)).max(20),
  extraFrameworks: z.array(z.number().int().min(0).max(20)).max(20).optional(),
});

async function handlePost(request: NextRequest) {
  const decision = getDecisionModelConfig(request.headers);
  if (!decision.apiKey) return NextResponse.json({ success: false, error: 'Contextual guidance needs a decision model key in AI settings.' }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, error: 'Invalid reference architecture context' }, { status: 400 });
  try { const result = await recommendReferenceArchitecture(parsed.data, decision); return NextResponse.json({ success: true, data: result.advice, trace: result.trace, call: result.call }); }
  catch { return NextResponse.json({ success: false, error: 'Could not refresh the reference architecture' }, { status: 502 }); }
}
async function postRequest(request: NextRequest) { return observeRequest(request.headers, 'advisor.reference_architecture', { 'gen_ai.provider.name': getDecisionModelConfig(request.headers).provider }, () => handlePost(request)); }

export const POST = withSavedKeys(postRequest);
