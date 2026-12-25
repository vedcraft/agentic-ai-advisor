import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { evaluateArchitectureFit } from '@/services/typesafe-opportunities';
import { getTypeSafeApiKey } from '@/services/request-ai-keys';
import { observeRequest } from '@/services/observability';

export const runtime = 'nodejs';
const bodySchema = z.object({ priorities: z.string().max(5000), constraints: z.string().max(5000), selections: z.array(z.object({ layerNum: z.string(), optionId: z.string() })).max(30) });
async function handlePost(request: NextRequest) {
  const apiKey = getTypeSafeApiKey(request);
  if (!apiKey) return NextResponse.json({ success: false, error: 'Contextual guidance needs a TypeSafe API key in AI settings.' }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, error: 'Invalid architecture selection' }, { status: 400 });
  try { return NextResponse.json({ success: true, data: await evaluateArchitectureFit(parsed.data, apiKey) }); }
  catch { return NextResponse.json({ success: false, error: 'Jev could not evaluate architecture fit' }, { status: 502 }); }
}
export async function POST(request: NextRequest) { return observeRequest(request.headers, 'advisor.architecture_fit', { 'gen_ai.provider.name': 'typesafe' }, () => handlePost(request)); }
