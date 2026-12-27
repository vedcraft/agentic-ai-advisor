// SPDX-License-Identifier: Apache-2.0
// Organization research through Tavily.
export interface OrganizationResearchSource {
  title: string;
  url: string;
}

export interface OrganizationResearchResult {
  context: string;
  sources: OrganizationResearchSource[];
  jevUsed?: boolean;
}

interface TavilySearchResponse {
  answer?: string;
  results?: Array<{ title?: string; url?: string; content?: string }>;
}

export async function researchOrganization(
  organizationName: string,
  fetchImpl: typeof fetch = fetch,
  keys?: { tavilyApiKey?: string; decision?: DecisionModelConfig },
): Promise<OrganizationResearchResult> {
  const apiKey = keys?.tavilyApiKey?.trim() || process.env.TAVILY_API_KEY?.trim();
  if (!apiKey) throw new Error('Organization research is not configured yet');

  const response = await fetchImpl('https://api.tavily.com/search', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: `${organizationName} company overview business model products services customers strategic priorities recent initiatives`,
      topic: 'general',
      search_depth: 'advanced',
      include_answer: 'advanced',
      include_raw_content: false,
      max_results: 5,
    }),
    signal: AbortSignal.timeout(25_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(response.status === 401 || response.status === 403
      ? 'Tavily API key was rejected'
      : `Organization research failed (${response.status})${detail ? `: ${detail.slice(0, 160)}` : ''}`);
  }

  const data = await response.json() as TavilySearchResponse;
  const candidates = (data.results ?? [])
    .filter((item): item is { title?: string; url: string; content?: string } => Boolean(item.url))
    .slice(0, 5)
    .map((item) => ({ title: item.title?.trim() || new URL(item.url).hostname, url: item.url, content: item.content?.trim() || '' }));
  let evidenceIndexes = candidates.map((_, index) => index);
  let jevUsed = false;
  const decision = keys?.decision?.apiKey ? keys.decision : undefined;
  if (decision) {
    try { evidenceIndexes = await selectResearchEvidence(organizationName, candidates, decision); jevUsed = true; } catch { /* retain deterministic fallback */ }
  }
  const evidence = evidenceIndexes.map((index) => candidates[index]).filter(Boolean);
  const sources = evidence.map(({ title, url }) => ({ title, url }));
  const fallbackContext = evidence
    .map((item) => item.content)
    .filter(Boolean)
    .slice(0, 3)
    .join('\n\n');
  // Prefer evidence-backed source text when Jev has accepted sources; retain the
  // search answer only as the no-Jev/no-evidence compatibility fallback.
  const context = decision
    ? fallbackContext || data.answer?.trim()
    : data.answer?.trim() || fallbackContext;

  if (!context) throw new Error(`No reliable public context was found for ${organizationName}`);
  return { context: context.slice(0, 5000), sources, jevUsed };
}
import { selectResearchEvidence } from './typesafe-opportunities';
import type { DecisionModelConfig } from './decision-model';
