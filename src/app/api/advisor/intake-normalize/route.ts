import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { normalizeIntake } from '@/services/typesafe-opportunities';
import { getTypeSafeApiKey } from '@/services/request-ai-keys';
import { observeRequest } from '@/services/observability';

export const runtime = 'nodejs';
const option = z.object({ label: z.string().max(100), value: z.string().max(240), description: z.string().max(500) });
const group = z.object({ text: z.string().max(5000), options: z.array(option).max(20) });
const bodySchema = z.object({ automations: group, outcomes: group, constraints: group });
async function handlePost(request: NextRequest) {
  const apiKey = getTypeSafeApiKey(request);
  if (!apiKey) return NextResponse.json({ success: false, error: 'Contextual guidance needs a TypeSafe API key in AI settings.' }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, error: 'Invalid intake' }, { status: 400 });
  try { return NextResponse.json({ success: true, data: await normalizeIntake(parsed.data, apiKey) }); }
  catch { return NextResponse.json({ success: false, error: 'Jev could not interpret the intake' }, { status: 502 }); }
}
export async function POST(request: NextRequest) { return observeRequest(request.headers, 'advisor.intake_normalize', { 'gen_ai.provider.name': 'typesafe' }, () => handlePost(request)); }
