// SPDX-License-Identifier: Apache-2.0
// /api/advisor/intake-normalize: maps free-text intake to the built-in choices.
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { normalizeIntake } from '@/services/typesafe-opportunities';
import { getDecisionModelConfig } from '@/services/decision-model';
import { observeRequest } from '@/services/observability';
import { withSavedKeys } from '@/services/saved-keys';

export const runtime = 'nodejs';
const option = z.object({ label: z.string().max(100), value: z.string().max(240), description: z.string().max(500) });
const group = z.object({ text: z.string().max(5000), options: z.array(option).max(20) });
const bodySchema = z.object({ automations: group, outcomes: group, constraints: group });
async function handlePost(request: NextRequest) {
  const decision = getDecisionModelConfig(request.headers);
  if (!decision.apiKey) return NextResponse.json({ success: false, error: 'Contextual guidance needs a decision model key in AI settings.' }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, error: 'Invalid intake' }, { status: 400 });
  try { return NextResponse.json({ success: true, data: await normalizeIntake(parsed.data, decision) }); }
  catch { return NextResponse.json({ success: false, error: 'The decision model could not interpret the intake' }, { status: 502 }); }
}
async function postRequest(request: NextRequest) { return observeRequest(request.headers, 'advisor.intake_normalize', { 'gen_ai.provider.name': getDecisionModelConfig(request.headers).provider }, () => handlePost(request)); }

export const POST = withSavedKeys(postRequest);
