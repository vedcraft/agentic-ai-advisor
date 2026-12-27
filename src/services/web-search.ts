// SPDX-License-Identifier: Apache-2.0
// Public web search for the assistant. Each provider is an entry in WEB_SEARCH_PROVIDERS plus an adapter in ADAPTERS.

export type WebPage = { title: string; url: string; detail: string };

export const WEB_SEARCH_PROVIDERS = {
  tavily: { label: 'Tavily', keyEnv: 'TAVILY_API_KEY', keyField: 'tavilyApiKey', header: 'x-tavily-api-key' },
  exa: { label: 'Exa', keyEnv: 'EXA_API_KEY', keyField: 'exaApiKey', header: 'x-exa-api-key' },
  parallel: { label: 'Parallel', keyEnv: 'PARALLEL_API_KEY', keyField: 'parallelApiKey', header: 'x-parallel-api-key' },
  firecrawl: { label: 'Firecrawl', keyEnv: 'FIRECRAWL_API_KEY', keyField: 'firecrawlApiKey', header: 'x-firecrawl-api-key' },
} as const;
export type WebSearchProvider = keyof typeof WEB_SEARCH_PROVIDERS;
export const WEB_SEARCH_IDS = Object.keys(WEB_SEARCH_PROVIDERS) as WebSearchProvider[];

type Hit = { title?: string; url?: string; text?: string };
type Adapter = { url: string; auth: (key: string) => Record<string, string>; body: (query: string) => object; hits: (data: never) => Hit[] };

const bearer = (key: string) => ({ Authorization: `Bearer ${key}` });
const ADAPTERS: Record<WebSearchProvider, Adapter> = {
  tavily: {
    url: 'https://api.tavily.com/search', auth: bearer,
    body: (query) => ({ query, search_depth: 'advanced', max_results: 5 }),
    hits: (data: { results?: Array<{ title?: string; url?: string; content?: string }> }) => (data.results ?? []).map((item) => ({ ...item, text: item.content })),
  },
  exa: {
    url: 'https://api.exa.ai/search', auth: bearer,
    body: (query) => ({ query, numResults: 5, contents: { text: { maxCharacters: 1500 } } }),
    hits: (data: { results?: Hit[] }) => data.results ?? [],
  },
  parallel: {
    url: 'https://api.parallel.ai/v1/search', auth: (key) => ({ 'x-api-key': key }),
    body: (query) => ({ objective: query, search_queries: [query.slice(0, 200)] }),
    hits: (data: { results?: Array<{ title?: string; url?: string; excerpts?: string[] }> }) => (data.results ?? []).map((item) => ({ ...item, text: item.excerpts?.join('\n') })),
  },
  firecrawl: {
    url: 'https://api.firecrawl.dev/v2/search', auth: bearer,
    body: (query) => ({ query, limit: 5 }),
    hits: (data: { data?: { web?: Array<{ title?: string; url?: string; description?: string }> } }) => (data.data?.web ?? []).map((item) => ({ ...item, text: item.description })),
  },
};

export async function searchWeb(query: string, provider: WebSearchProvider, apiKey: string, fetchImpl: typeof fetch = fetch): Promise<WebPage[]> {
  const adapter = ADAPTERS[provider];
  const response = await fetchImpl(adapter.url, {
    method: 'POST',
    headers: { ...adapter.auth(apiKey), 'Content-Type': 'application/json' },
    // Tavily rejects queries over 400 characters.
    body: JSON.stringify(adapter.body(query.slice(0, 400))),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`${WEB_SEARCH_PROVIDERS[provider].label} search failed (${response.status})`);
  return adapter.hits(await response.json() as never).slice(0, 5).flatMap((item) => {
    const url = item.url ?? '';
    const detail = item.text?.trim();
    return /^https?:\/\//.test(url) && URL.canParse(url) && detail ? [{ title: item.title?.trim() || new URL(url).hostname, url, detail }] : [];
  });
}

/** The chosen provider if a key exists for it; with no choice, the first that has one. Never one the user did not pick. */
export function resolveWebSearch(chosen: string | null | undefined, keyFor: (provider: WebSearchProvider) => string | null | undefined) {
  const candidates = WEB_SEARCH_IDS.includes(chosen as WebSearchProvider) ? [chosen as WebSearchProvider] : WEB_SEARCH_IDS;
  for (const provider of candidates) {
    const key = keyFor(provider)?.trim();
    if (key) return { provider, key };
  }
  return null;
}

/** Requests to change the form or remember something. Their text is the user's own and has nothing to look up. */
export const isEditRequest = (question: string) => /^\s*((please|now|also|help me|(can|could|would) you)[\s,]+)*(fill|set|remember|save|enter|put|change|update|draft|write|add|select|choose)\b/i.test(question);

/** Questions that want analysis, so the web is searched up front instead of leaving it to the model.
 *  ponytail: a word list; the model can still call searchWeb for anything it misses. */
export const wantsResearch = (question: string) => !isEditRequest(question) && /\b(compar\w*|versus|vs\.?|differen(ce|ces|t from)|opinion|trade-?offs?|pros|cons|analy[sz](e|is)|evaluat\w*|research|latest|search (the )?web|insights?)\b/i.test(question);
