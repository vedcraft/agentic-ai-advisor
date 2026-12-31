// SPDX-License-Identifier: Apache-2.0
// /api/advisor/integration-status: configured integrations for the technical details panel. Returns no secrets.
import { WEB_SEARCH_PROVIDERS } from '@/services/web-search';
import { NextResponse } from 'next/server';
import { DECISION_PROVIDERS, decisionServerKey, defaultDecisionProvider, resolveDecisionConfig } from '@/services/decision-providers';
import { SHARED_KEY_PROVIDERS, isSharedKeyProvider, publicProviderConfig } from '@/services/provider-config';
import { graphConfig, graphConfigured } from '@/services/enterprise-context-graph';
import { isDemoSession } from '@/services/demo/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (process.env.NEXT_PUBLIC_ENABLE_TECHNICAL_DETAILS !== 'true') {
    return NextResponse.json({ error: 'Technical details are disabled.' }, { status: 404 });
  }
  if (await isDemoSession()) {
    const configured = [['model', 'Demo model', 'Simulated'], ['jev', 'Demo decision model', 'Simulated'], ['mem0', 'Demo memory', 'Stored in Postgres'], ['postgres', 'Postgres', 'Workspace snapshots'], ['tavily', 'Demo web search', 'Simulated']].map(([id, label, detail]) => ({ id, label, detail }));
    return NextResponse.json({ configured }, { headers: { 'Cache-Control': 'no-store' } });
  }
  const provider = publicProviderConfig(process.env);
  const graph = graphConfig(process.env);
  const decision = defaultDecisionProvider(process.env);
  const { model, deployment } = resolveDecisionConfig(new Headers(), process.env);
  const decisionModel = decision === 'microsoft-decision-1' ? deployment : model;
  const configured = [
    ...(provider.configured ? [{ id: 'model', label: provider.provider === 'azure-openai' ? 'Azure OpenAI' : provider.provider === 'gemini' ? 'Google Gemini' : provider.provider === 'bedrock' ? 'Amazon Bedrock' : isSharedKeyProvider(provider.provider) ? SHARED_KEY_PROVIDERS[provider.provider].label : 'OpenAI', detail: provider.modelId }] : []),
    ...(decisionServerKey(process.env, decision) ? [{ id: decision, label: DECISION_PROVIDERS[decision].label, detail: ['Decision guidance', decisionModel].filter(Boolean).join(' · ') }] : []),
    ...(process.env.MEM0_API_KEY?.trim() ? [{ id: 'mem0', label: 'Mem0', detail: 'Semantic recall' }] : []),
    ...(process.env.DATABASE_URL?.trim() ? [{ id: 'postgres', label: 'Postgres', detail: 'Workspace snapshots' }] : []),
    ...(process.env.TAVILY_API_KEY?.trim() ? [{ id: 'tavily', label: 'Tavily', detail: 'Organization research and web search' }] : []),
    ...(['exa', 'parallel', 'firecrawl'] as const).flatMap((id) => process.env[WEB_SEARCH_PROVIDERS[id].keyEnv]?.trim() ? [{ id, label: WEB_SEARCH_PROVIDERS[id].label, detail: 'Web search' }] : []),
    ...(graphConfigured(graph) ? [{ id: 'ecg', label: graph.provider === 'graphify' ? 'Graphify Cloud' : graph.provider === 'neo4j' ? 'Neo4j AuraDB' : 'FalkorDB', detail: graph.mcpUrl ? 'Enterprise Context Graph · MCP' : 'Enterprise Context Graph' }] : []),
    ...(provider.observability?.provider === 'langfuse' && provider.observability.langfuse ? [{ id: 'observability', label: 'Langfuse Cloud', detail: 'AI traces · US' }] : []),
    ...(provider.observability?.provider === 'braintrust' && provider.observability.braintrust ? [{ id: 'observability', label: 'Braintrust Cloud', detail: 'AI traces' }] : []),
  ];
  return NextResponse.json({ configured }, { headers: { 'Cache-Control': 'no-store' } });
}
