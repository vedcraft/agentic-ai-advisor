import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { researchOrganization } from '@/services/organization-research';
import { getDecisionModelConfig } from '@/services/decision-model';
import { getTavilyApiKey } from '@/services/request-ai-keys';
import { observeRequest } from '@/services/observability';

export const runtime = 'nodejs';
export const maxDuration = 30;

const requestSchema = z.object({
  organizationName: z.string().trim().min(2).max(200),
});

async function handlePost(request: NextRequest) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Enter a valid organization name' }, { status: 400 });
  }

  try {
    const data = await researchOrganization(parsed.data.organizationName, fetch, { tavilyApiKey: getTavilyApiKey(request), decision: getDecisionModelConfig(request.headers) });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Organization research failed';
    return NextResponse.json({ success: false, error: message }, { status: message.includes('not configured') ? 503 : 502 });
  }
}
export async function POST(request: NextRequest) { return observeRequest(request.headers, 'advisor.organization_context', { 'app.route': '/api/advisor/organization-context' }, () => handlePost(request)); }
