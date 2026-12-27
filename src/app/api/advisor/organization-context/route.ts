// SPDX-License-Identifier: Apache-2.0
// /api/advisor/organization-context: researches an organization on the web to prefill intake.
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { researchOrganization } from '@/services/organization-research';
import { getDecisionModelConfig } from '@/services/decision-model';
import { getTavilyApiKey } from '@/services/request-ai-keys';
import { observeRequest } from '@/services/observability';
import { withSavedKeys } from '@/services/saved-keys';
import { isDemo } from '@/services/demo/context';
import { mockSearchFetch } from '@/services/demo/mock';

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
    const data = await researchOrganization(parsed.data.organizationName, isDemo() ? mockSearchFetch : fetch, { tavilyApiKey: isDemo() ? 'demo' : getTavilyApiKey(request), decision: getDecisionModelConfig(request.headers) });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Organization research failed';
    return NextResponse.json({ success: false, error: message }, { status: message.includes('not configured') ? 503 : 502 });
  }
}
async function postRequest(request: NextRequest) { return observeRequest(request.headers, 'advisor.organization_context', { 'app.route': '/api/advisor/organization-context' }, () => handlePost(request)); }

export const POST = withSavedKeys(postRequest);
