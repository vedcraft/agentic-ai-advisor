// SPDX-License-Identifier: Apache-2.0
// /api/advisor/graphify-repositories: lists Graphify repositories for the user's MCP token.
import { NextRequest, NextResponse } from 'next/server';
import { graphConfig, listGraphifyRepositories } from '@/services/enterprise-context-graph';
import { withSavedKeys } from '@/services/saved-keys';
import { isDemo } from '@/services/demo/context';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function getRequest(request: NextRequest) {
  if (isDemo()) return NextResponse.json({ repositories: [] });
  const config = graphConfig(process.env, {
    provider: 'graphify',
    mcpUrl: request.headers.get('x-ecg-mcp-url') || undefined,
    mcpToken: request.headers.get('x-ecg-mcp-token') || undefined,
  });
  if (!config.mcpToken) return NextResponse.json({ repositories: [], error: 'Set a Graphify MCP access token.' }, { status: 400 });
  try {
    const repositories = await listGraphifyRepositories(config);
    return NextResponse.json({ repositories }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ repositories: [], error: 'Graphify repositories could not be loaded. Check the MCP endpoint and token.' }, { status: 502 });
  }
}

export const GET = withSavedKeys(getRequest);
