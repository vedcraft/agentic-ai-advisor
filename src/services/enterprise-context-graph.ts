// SPDX-License-Identifier: Apache-2.0
// Read-only queries against Graphify, Neo4j or FalkorDB.
export type GraphProvider = 'none' | 'graphify' | 'neo4j' | 'falkordb';
export type GraphConfig = {
  provider: GraphProvider;
  neo4jUri?: string;
  neo4jUsername?: string;
  neo4jPassword?: string;
  neo4jDatabase?: string;
  falkorUrl?: string;
  falkorGraph?: string;
  mcpUrl?: string;
  mcpToken?: string;
  mcpTool?: string;
  graphifyRepository?: string;
  knowledgeBase?: boolean;
  /** A downloaded copy of the wiki's search index, used instead of GitHub and Graphify. */
  wikiIndexPath?: string;
  /** The published site of the wiki that the graph was built from. */
  docsUrl?: string;
};
export type GraphFact = { title: string; detail: string; relation?: string; related?: string; source?: string; labels: string[] };

/** Resolve graph credentials only when the effective destination matches deployment configuration. */
export function graphConfig(env: Record<string, string | undefined>, overrides: Partial<GraphConfig> = {}): GraphConfig {
  const provider = overrides.provider || (env.ECG_PROVIDER === 'graphify' || env.ECG_PROVIDER === 'neo4j' || env.ECG_PROVIDER === 'falkordb' ? env.ECG_PROVIDER : 'none');
  // A provider switch must not reuse an MCP endpoint left over from a different
  // graph. Direct database adapters remain the default for Neo4j and FalkorDB.
  const useServerMcp = env.ECG_PROVIDER === provider && (provider === 'graphify' || env.ECG_MCP_PROVIDER === provider);
  const serverMcpUrl = (useServerMcp && env.ECG_MCP_URL) || (provider === 'graphify' ? 'https://api.graphify.com/v1/mcp' : undefined);
  const mcpUrl = overrides.mcpUrl || serverMcpUrl;
  const neo4jUri = overrides.neo4jUri || env.NEO4J_URI;
  return {
    provider,
    neo4jUri,
    neo4jUsername: overrides.neo4jUsername || (neo4jUri === env.NEO4J_URI ? env.NEO4J_USERNAME : undefined),
    neo4jPassword: overrides.neo4jPassword || (neo4jUri === env.NEO4J_URI ? env.NEO4J_PASSWORD : undefined),
    neo4jDatabase: overrides.neo4jDatabase || env.NEO4J_DATABASE || 'neo4j',
    falkorUrl: overrides.falkorUrl || env.FALKORDB_URL,
    falkorGraph: overrides.falkorGraph || env.FALKORDB_GRAPH,
    mcpUrl,
    mcpToken: overrides.mcpToken || (useServerMcp && mcpUrl === serverMcpUrl ? env.ECG_MCP_TOKEN : undefined),
    mcpTool: overrides.mcpTool || (useServerMcp ? env.ECG_MCP_TOOL : undefined) || (provider === 'graphify' ? 'query_graph' : undefined),
    graphifyRepository: overrides.graphifyRepository || env.ECG_GRAPHIFY_REPOSITORY,
    // The site describes the server's own graph, never one that a user connects.
    docsUrl: env.ECG_PROVIDER === provider && !overrides.falkorUrl && !overrides.falkorGraph && !overrides.neo4jUri && !overrides.neo4jDatabase ? env.ECG_DOCS_URL?.trim() || undefined : undefined,
  };
}

export function graphConfigured(config: GraphConfig): boolean {
  if (config.knowledgeBase && config.wikiIndexPath) return true;
  if (config.provider === 'graphify') return Boolean(config.mcpUrl && config.mcpToken && config.graphifyRepository);
  if (config.mcpUrl && config.mcpTool) return true;
  if (config.provider === 'neo4j') return Boolean(config.neo4jUri && config.neo4jUsername && config.neo4jPassword);
  if (config.provider === 'falkordb') return Boolean(config.falkorUrl && config.falkorGraph);
  return false;
}

const KNOWLEDGE_BASE_REPOSITORY = 'ankurkumarz/agentic-ai-knowledge-base';
const KNOWLEDGE_BASE_SITE = 'https://agentic-ai.readthedocs.io/en/latest/';

/** The built-in wiki search. Server environment only, so the key never follows a user-supplied endpoint. */
export function knowledgeBaseConfig(env: Record<string, string | undefined>): GraphConfig {
  return { provider: 'graphify', knowledgeBase: true, mcpUrl: 'https://api.graphify.com/mcp', mcpTool: 'query_graph', mcpToken: env.GRAPHIFY_API_KEY?.trim(), graphifyRepository: KNOWLEDGE_BASE_REPOSITORY, wikiIndexPath: env.KNOWLEDGE_BASE_INDEX?.trim() || undefined };
}

/** Map a MkDocs source path such as docs/Concepts/README.md to its published page. */
export function readTheDocsUrl(path: string, site = KNOWLEDGE_BASE_SITE): string {
  return site.replace(/\/*$/, '/') + path.replace(/^docs\//, '').replace(/(^|\/)(README|index)\.md$/, '$1').replace(/\.md$/, '/');
}

export type GraphifyRepository = { repositoryId: string; fullName: string; queryable: boolean; webUrl?: string; defaultBranch?: string };

export function parseGraphifyRepositories(content: unknown): GraphifyRepository[] {
  if (!Array.isArray(content)) return [];
  const text = content.find((item) => item?.type === 'text' && typeof item.text === 'string')?.text;
  if (!text) return [];
  const parsed = JSON.parse(text) as { repositories?: unknown[] };
  return (parsed.repositories || []).filter((item): item is GraphifyRepository => Boolean(item && typeof item === 'object' && typeof (item as GraphifyRepository).repositoryId === 'string' && typeof (item as GraphifyRepository).fullName === 'string')).map((item) => ({ repositoryId: item.repositoryId, fullName: item.fullName, queryable: item.queryable === true, webUrl: item.webUrl, defaultBranch: item.defaultBranch }));
}

export type WikiEntry = { title: string; path: string };

export function wikiEntries(mkdocs: string): WikiEntry[] {
  return mkdocs.split('\n').flatMap((line) => {
    const match = line.match(/^\s*-\s*(.+?):\s*['"]?([^'"\s]+\.md)['"]?\s*$/);
    if (!match || match[2].startsWith('/') || match[2].includes('..')) return [];
    return [{ title: match[1].replace(/^\d+(?:\.\d+)*\s*/, '').trim(), path: match[2] }];
  });
}

export function matchingWikiEntry(query: string, entries: WikiEntry[]): WikiEntry | undefined {
  const stop = new Set(['check', 'find', 'show', 'tell', 'about', 'from', 'wiki', 'the', 'and', 'for', 'with', 'what', 'please', 'explain']);
  const words = [...new Set((query.toLowerCase().match(/[a-z][a-z-]{2,}/g) || []).filter((word) => !stop.has(word)))];
  if (!words.length) return undefined;
  const scored = entries.map((entry) => {
    const title = entry.title.toLowerCase();
    const matches = words.filter((word) => title.includes(word)).length;
    const coreTitle = title.replace(/\s*\([^)]*\).*$/, '').trim();
    return { entry, coverage: matches / words.length, matches, exact: coreTitle.length >= 10 && query.toLowerCase().includes(coreTitle) };
  }).filter((item) => item.matches >= 2 && (item.coverage >= 0.6 || item.exact));
  scored.sort((a, b) => Number(b.exact) - Number(a.exact) || b.coverage - a.coverage || b.matches - a.matches || a.entry.title.length - b.entry.title.length);
  return scored[0]?.entry;
}

export async function retrieveWikiDocument(query: string, repository: GraphifyRepository, fetcher: typeof fetch = fetch): Promise<GraphFact | null> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository.fullName)) return null;
  const branch = repository.defaultBranch || 'main';
  if (!/^[\w.\/-]+$/.test(branch) || branch.includes('..')) return null;
  const root = `https://raw.githubusercontent.com/${repository.fullName}/${branch}/`;
  const navigation = await fetcher(root + 'mkdocs.yml', { signal: AbortSignal.timeout(7000) });
  if (!navigation.ok) return null;
  const entry = matchingWikiEntry(query, wikiEntries(await navigation.text()));
  if (!entry) return null;
  const page = await fetcher(root + 'docs/' + entry.path, { signal: AbortSignal.timeout(7000) });
  if (!page.ok) return null;
  const markdown = await page.text();
  const headings = markdown.split('\n').filter((line) => /^#{1,3}\s/.test(line)).slice(0, 40).join('\n');
  const detail = `${markdown.slice(0, 10000)}\n\nPage headings:\n${headings}`.slice(0, 12000);
  return { title: entry.title, detail, source: `https://github.com/${repository.fullName}/blob/${branch}/docs/${entry.path}`, labels: ['Wiki'] };
}

/**
 * Graphify Cloud indexes this repository's code, not its article text, so the wiki pages come from the MkDocs navigation.
 * ponytail: matches page titles and paths only; use full-text search if Graphify or Read the Docs content gets indexed.
 */
export async function searchWiki(query: string, repository: GraphifyRepository, fetcher: typeof fetch = fetch): Promise<GraphFact[]> {
  const root = `https://raw.githubusercontent.com/${repository.fullName}/${repository.defaultBranch || 'main'}/`;
  // raw.githubusercontent.com returns 503s at times: retry once, then ask GitHub's API for the same file. Cache what succeeds.
  const get = async (path: string) => {
    const attempt = (url: string, headers?: Record<string, string>) => fetcher(url, { headers, signal: AbortSignal.timeout(7000), next: { revalidate: 3600 } } as RequestInit)
      .then((response) => response.ok ? response : null, () => null);
    const first = await attempt(root + path);
    if (first) return first;
    await new Promise((resolve) => setTimeout(resolve, 500));
    // ponytail: the API allows 60 unsigned calls an hour, so it is only the fallback.
    return await attempt(root + path) ?? attempt(`https://api.github.com/repos/${repository.fullName}/contents/${path}?ref=${repository.defaultBranch || 'main'}`, { Accept: 'application/vnd.github.raw+json' });
  };
  const navigation = await get('mkdocs.yml');
  if (!navigation) throw new Error('The wiki navigation could not be loaded.');
  const stop = new Set(['what', 'which', 'how', 'the', 'and', 'for', 'with', 'about', 'are', 'can', 'does', 'have', 'our', 'should', 'would', 'know', 'tell', 'show', 'explain', 'there', 'agent', 'agentic']);
  const words = [...new Set((query.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((word) => !stop.has(word)).map((word) => word.replace(/(ing|ed|s)$/, '')))];
  const matches = wikiEntries(await navigation.text())
    .map((entry) => ({ entry, score: words.filter((word) => `${entry.title} ${entry.path}`.toLowerCase().includes(word)).length }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 15)
    .map((item) => item.entry);
  if (!matches.length) return [];
  const pages = await Promise.all(matches.slice(0, 3).map(async (entry) => {
    const page = await get('docs/' + entry.path);
    return page ? { title: entry.title, detail: (await page.text()).slice(0, 4000), source: readTheDocsUrl(entry.path), labels: ['Wiki'] } : null;
  }));
  const index = matches.map((entry) => `${entry.title}: ${readTheDocsUrl(entry.path)}`).join('\n');
  return [{ title: 'Matching wiki pages', detail: index, source: KNOWLEDGE_BASE_SITE, labels: ['Wiki'] }, ...pages.filter((page) => page !== null)];
}

async function connectGraphMcp(config: GraphConfig) {
  const { Client } = await import('@modelcontextprotocol/sdk/client/index.js');
  const { StreamableHTTPClientTransport } = await import('@modelcontextprotocol/sdk/client/streamableHttp.js');
  const transport = new StreamableHTTPClientTransport(new URL(config.mcpUrl!), {
    // One signal covers connect, repository lookup and query; the wiki search gets longer.
    requestInit: { headers: config.mcpToken ? { Authorization: `Bearer ${config.mcpToken}` } : {}, signal: AbortSignal.timeout(config.knowledgeBase ? 25000 : 10000) },
  });
  const client = new Client({ name: 'agentic-ai-advisor', version: '0.1.0' });
  await client.connect(transport);
  return client;
}

export async function listGraphifyRepositories(config: GraphConfig): Promise<GraphifyRepository[]> {
  if (!config.mcpUrl || !config.mcpToken) return [];
  const client = await connectGraphMcp(config);
  try {
    const result = await client.callTool({ name: 'list_repositories', arguments: {} }, undefined, { timeout: 10000 });
    if (result.isError) throw new Error('Graphify could not list repositories.');
    return parseGraphifyRepositories(result.content);
  } finally { await client.close(); }
}

export async function queryGraphMcp(query: string, config: GraphConfig): Promise<GraphFact[]> {
  if (!config.mcpUrl || !config.mcpTool) return [];
  const client = await connectGraphMcp(config);
  try {
    const available = await client.listTools();
    const tool = available.tools.find((item) => item.name === config.mcpTool);
    if (!tool) throw new Error(`MCP tool ${config.mcpTool} is not available.`);
    const fields = tool.inputSchema.properties || {};
    const terms = termsFor(query);
    if (config.provider !== 'graphify' && !terms.length) return [];
    let repository: GraphifyRepository | undefined;
    if (config.provider === 'graphify') {
      const candidates = await client.callTool({ name: 'list_repositories', arguments: {} }, undefined, { timeout: 10000 });
      const target = config.graphifyRepository!.toLowerCase();
      repository = parseGraphifyRepositories(candidates.content).find((item) => item.queryable && (item.repositoryId.toLowerCase() === target || item.fullName.toLowerCase() === target || item.fullName.toLowerCase().endsWith('/' + target)));
      if (!repository) throw new Error('Selected Graphify repository is unavailable or not queryable.');
    }
    const argumentsForTool: Record<string, unknown> = config.provider === 'graphify'
      ? { question: query, repository_id: repository!.repositoryId, budget: 1600 }
      : { [fields.query ? 'query' : fields.cypher ? 'cypher' : 'statement']: searchCypher(terms.length) };
    if (config.provider !== 'graphify') {
      const parameterField = fields.params ? 'params' : fields.parameters ? 'parameters' : null;
      if (!parameterField) throw new Error('The selected MCP tool must accept query parameters.');
      argumentsForTool[parameterField] = Object.fromEntries(terms.map((term, index) => [`term${index}`, term]));
    }
    const result = await client.callTool({ name: config.mcpTool, arguments: argumentsForTool }, undefined, { timeout: 10000 });
    if (result.isError) throw new Error('The graph MCP tool returned an error.');
    const content = Array.isArray(result.content) ? result.content : [];
    const raw = content.filter((item): item is { type: 'text'; text: string } => Boolean(item && item.type === 'text' && typeof item.text === 'string')).map((item) => item.text).join('\n');
    let detail = raw;
    if (config.provider === 'graphify') {
      try { const parsed = JSON.parse(raw) as { result?: { context?: string } }; detail = parsed.result?.context || raw; } catch { /* MCP servers may return plain text. */ }
    }
    if (config.knowledgeBase) {
      const pages = [...new Set(detail.match(/docs\/[\w./-]+\.md/g) || [])].slice(0, 6).map((path) => readTheDocsUrl(path));
      return [
        // Graph results that name no wiki page are build scripts and tests, which would only mislead.
        ...(pages.length ? [{ title: 'Knowledge graph result', detail: [`Published pages: ${pages.join(' ')}`, detail].join('\n').slice(0, 7000), source: pages[0], labels: ['MCP'] }] : []),
      ];
    }
    const wiki = repository ? await retrieveWikiDocument(query, repository).catch(() => null) : null;
    if (wiki) return [wiki];
    return detail ? [{ title: `${config.provider} graph result`, detail: detail.slice(0, 7000), source: repository?.webUrl, labels: ['MCP'] }] : [];
  } finally { await client.close(); }
}

/** A search reads every node, so a very large graph must not hold up the answer. */
const GRAPH_TIMEOUT_MS = 10_000;

// Common text properties let an existing graph participate without requiring a
// vendor-specific index or a fixed ontology. `label`, `rationale` and `source_file` come from `graphify export`. The query is parameterized and bounded.
function searchCypher(count: number): string {
  const text = `toLower(coalesce(n.name, '') + ' ' + coalesce(n.title, '') + ' ' + coalesce(n.label, '') + ' ' + coalesce(n.description, '') + ' ' + coalesce(n.summary, '') + ' ' + coalesce(n.rationale, '') + ' ' + coalesce(n.content, ''))`;
  const score = Array.from({ length: count }, (_, index) => `CASE WHEN text CONTAINS $term${index} THEN 1 ELSE 0 END`).join(' + ');
  // Nodes that match the most words come first, then those with the shortest title. Two links each, so one busy node cannot fill the answer.
  return `MATCH (n) WITH n, ${text} AS text WITH n, ${score} AS score WHERE score > 0
    WITH n, score, size(toString(coalesce(n.name, n.title, n.label, ''))) AS length ORDER BY score DESC, length LIMIT 8
    CALL { WITH n OPTIONAL MATCH (n)-[r]-(m) RETURN r, m LIMIT 2 }
    RETURN n AS node, r AS relation, m AS neighbor ORDER BY score DESC, length LIMIT 12`;
}

function termsFor(query: string): string[] {
  const words = query.toLowerCase().match(/[a-z0-9][a-z0-9-]{2,}/g) || [];
  const stop = new Set(['the', 'and', 'for', 'with', 'about', 'what', 'how', 'does', 'work', 'should', 'would', 'could', 'your', 'from', 'that', 'this', 'into', 'when', 'where', 'which', 'architecture', 'design', 'agentic']);
  return [...new Set(words.filter((word) => !stop.has(word)))].slice(0, 6);
}

type GraphNode = { labels?: string[]; properties?: Record<string, unknown> } | null;
type GraphRelation = { type?: string; relationshipType?: string } | null;

export function normalizeGraphRows(rows: Array<{ node?: GraphNode; relation?: GraphRelation; neighbor?: GraphNode }>, docsUrl?: string): GraphFact[] {
  return rows.map(({ node, relation, neighbor }) => {
    const props = node?.properties || {};
    const other = neighbor?.properties || {};
    const pick = (record: Record<string, unknown>, keys: string[]) => keys.map((key) => record[key]).find((value) => typeof value === 'string' && value.trim()) as string | undefined;
    return {
      title: pick(props, ['name', 'title', 'label']) || '(untitled node)',
      detail: (pick(props, ['description', 'summary', 'content', 'rationale']) || '').slice(0, 1200),
      relation: relation?.type || relation?.relationshipType,
      related: pick(other, ['name', 'title', 'label']),
      source: pick(props, ['sourceUrl', 'source_url', 'url', 'source', 'reference']) ?? publishedFile(pick(props, ['source_file']), docsUrl),
      labels: node?.labels || [],
    };
  }).filter((fact) => fact.title !== '(untitled node)' || fact.detail);
}

/** A Graphify `source_file` as a link to its page on the published MkDocs site. With a site, a file outside docs/ has no page. */
function publishedFile(file: string | undefined, site: string | undefined): string | undefined {
  if (!file || !site || /^https?:/.test(file)) return file;
  return file.startsWith('docs/') ? readTheDocsUrl(file, site) : undefined;
}

export async function queryEnterpriseContextGraph(query: string, config: GraphConfig): Promise<GraphFact[]> {
  if (!graphConfigured(config)) return [];
  if (config.knowledgeBase && config.wikiIndexPath) {
    const { searchWikiIndex } = await import('./wiki-index');
    return (await searchWikiIndex(query, config.wikiIndexPath, KNOWLEDGE_BASE_SITE)).map((page) => ({ ...page, labels: ['Wiki'] }));
  }
  if (config.knowledgeBase) {
    // The wiki lookup decides success; a Graphify outage must not hide pages we can still read.
    const [wiki, graph] = await Promise.all([
      searchWiki(query, { repositoryId: config.graphifyRepository!, fullName: config.graphifyRepository!, queryable: true }),
      queryGraphMcp(query, config).catch((error) => {
        console.error('Graphify search failed:', error instanceof Error ? error.message : error);
        return [];
      }),
    ]);
    return [...wiki, ...graph];
  }
  if (config.provider === 'graphify' || (config.mcpUrl && config.mcpTool)) return queryGraphMcp(query, config);
  const terms = termsFor(query);
  if (!terms.length) return [];
  const cypher = searchCypher(terms.length);
  const params = Object.fromEntries(terms.map((term, index) => [`term${index}`, term]));
  if (config.provider === 'neo4j') {
    const { default: neo4j } = await import('neo4j-driver');
    const driver = neo4j.driver(config.neo4jUri!, neo4j.auth.basic(config.neo4jUsername!, config.neo4jPassword!), { connectionTimeout: 5000, connectionAcquisitionTimeout: 5000, maxTransactionRetryTime: 3000, maxConnectionPoolSize: 2 });
    try {
      const result = await driver.executeQuery(cypher, params, { database: config.neo4jDatabase, routing: neo4j.routing.READ, transactionConfig: { timeout: GRAPH_TIMEOUT_MS } });
      return normalizeGraphRows(result.records.map((record) => ({ node: record.get('node'), relation: record.get('relation'), neighbor: record.get('neighbor') })), config.docsUrl);
    } finally { await driver.close(); }
  }
  const { FalkorDB } = await import('falkordb');
  const db = await FalkorDB.connect({ url: config.falkorUrl!, socket: { connectTimeout: 5000, reconnectStrategy: false } });
  try {
    const result = await db.selectGraph(config.falkorGraph!).roQuery(cypher, { params, TIMEOUT: GRAPH_TIMEOUT_MS });
    return normalizeGraphRows((result.data || []).map((row) => {
      const record = row as Record<string, unknown>;
      return { node: record.node as GraphNode, relation: record.relation as GraphRelation, neighbor: record.neighbor as GraphNode };
    }), config.docsUrl);
  } finally { await db.close(); }
}
