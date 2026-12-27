// SPDX-License-Identifier: Apache-2.0
/**
 * The services a user can connect with their own key. A key is stored and sent only with the settings listed
 * beside it: changing one of its `destination` settings means entering the key again.
 * The Neon URL is absent on purpose: it is a database login rather than an API key, and is never saved.
 */
export const CONNECTIONS = {
  model: { label: 'AI model', secrets: ['credential'], destination: ['provider', 'endpoint', 'region'], settings: ['modelId'] },
  decision: { label: 'Decision model', secrets: ['decisionApiKey'], destination: ['decisionModel', 'decisionEndpoint'], settings: ['decisionModelName', 'decisionDeployment'] },
  tavily: { label: 'Tavily search', secrets: ['tavilyApiKey'], destination: [], settings: [] },
  exa: { label: 'Exa search', secrets: ['exaApiKey'], destination: [], settings: [] },
  parallel: { label: 'Parallel search', secrets: ['parallelApiKey'], destination: [], settings: [] },
  firecrawl: { label: 'Firecrawl search', secrets: ['firecrawlApiKey'], destination: [], settings: [] },
  typesafe: { label: 'TypeSafe / Jev', secrets: ['typesafeApiKey'], destination: [], settings: [] },
  mem0: { label: 'Mem0 memory', secrets: ['mem0ApiKey'], destination: ['mem0ProjectId'], settings: [] },
  tracing: { label: 'AI observability', secrets: ['langfusePublicKey', 'langfuseSecretKey', 'braintrustApiKey'], destination: ['observabilityProvider'], settings: ['braintrustProjectId', 'observabilityCaptureContent'] },
  graph: { label: 'Context graph', secrets: ['graphMcpToken', 'neo4jPassword', 'falkorUrl'], destination: ['graphProvider', 'graphMcpUrl', 'neo4jUri'], settings: ['graphMcpTool', 'graphifyRepository', 'neo4jUsername', 'neo4jDatabase', 'falkorGraph'] },
} as const;

export type ConnectionId = keyof typeof CONNECTIONS;

/** Connections that keep one saved key for each provider chosen in this field. */
const VARIANT_FIELDS: Partial<Record<ConnectionId, 'provider' | 'decisionModel'>> = { model: 'provider', decision: 'decisionModel' };
export const variantField = (id: ConnectionId) => VARIANT_FIELDS[id];
/** Names one saved key, such as "model:openai" or "tavily". */
export function rowKey(id: ConnectionId, values: Partial<Record<string, unknown>>): string {
  const field = VARIANT_FIELDS[id];
  return field ? `${id}:${String(values[field] ?? '')}` : id;
}
export const rowConnection = (row: string) => row.split(':')[0];
type Definition = typeof CONNECTIONS[ConnectionId];
export type SecretField = Definition['secrets'][number];
export type ConnectionField = SecretField | Definition['destination'][number] | Definition['settings'][number];
export type ConnectionValues = Partial<Record<ConnectionField, string>>;
type ConnectionState = Record<ConnectionField, string | boolean>;

/** What the browser may know about a saved connection: which keys exist, never their values. */
export type SavedConnection = { id: ConnectionId; row: string; settings: ConnectionValues; secrets: SecretField[] };
/** `saved` is ordered oldest first. */
export type SavedKeys = { saved: SavedConnection[]; unreadable: string[] };

export const CONNECTION_IDS = Object.keys(CONNECTIONS) as ConnectionId[];
export const isConnectionId = (value: unknown): value is ConnectionId => typeof value === 'string' && Object.hasOwn(CONNECTIONS, value);
export const secretFields = (id: ConnectionId): readonly SecretField[] => CONNECTIONS[id].secrets;
export const destinationFields = (id: ConnectionId): readonly ConnectionField[] => CONNECTIONS[id].destination;
export const settingFields = (id: ConnectionId): readonly ConnectionField[] => [...CONNECTIONS[id].destination, ...CONNECTIONS[id].settings];

/** Names the saved connections a request wants to use, for example `model,mem0?`. A trailing ? means "if one is saved". */
export const SAVED_KEYS_HEADER = 'x-saved-keys';

const HEADERS: Record<Exclude<ConnectionId, 'model'>, Partial<Record<ConnectionField, string>>> = {
  decision: { decisionApiKey: 'x-decision-api-key', decisionModel: 'x-decision-model', decisionModelName: 'x-decision-model-name', decisionEndpoint: 'x-decision-endpoint', decisionDeployment: 'x-decision-deployment' },
  tavily: { tavilyApiKey: 'x-tavily-api-key' },
  exa: { exaApiKey: 'x-exa-api-key' },
  parallel: { parallelApiKey: 'x-parallel-api-key' },
  firecrawl: { firecrawlApiKey: 'x-firecrawl-api-key' },
  typesafe: { typesafeApiKey: 'x-typesafe-api-key' },
  mem0: { mem0ApiKey: 'x-mem0-api-key', mem0ProjectId: 'x-mem0-project-id' },
  tracing: { observabilityProvider: 'x-observability-provider', observabilityCaptureContent: 'x-observability-capture-content', langfusePublicKey: 'x-langfuse-public-key', langfuseSecretKey: 'x-langfuse-secret-key', braintrustApiKey: 'x-braintrust-api-key', braintrustProjectId: 'x-braintrust-project-id' },
  graph: { graphProvider: 'x-ecg-provider', graphMcpUrl: 'x-ecg-mcp-url', graphMcpToken: 'x-ecg-mcp-token', graphMcpTool: 'x-ecg-mcp-tool', graphifyRepository: 'x-ecg-graphify-repository', neo4jUri: 'x-neo4j-uri', neo4jUsername: 'x-neo4j-username', neo4jPassword: 'x-neo4j-password', neo4jDatabase: 'x-neo4j-database', falkorUrl: 'x-falkordb-url', falkorGraph: 'x-falkordb-graph' },
};

/** Every request header a connection can set. The model travels in the request body instead. */
export const headerNames = (id: ConnectionId): string[] => id === 'model' ? [] : Object.values(HEADERS[id]);

/** Only the selected graph or tracing provider's own fields are relevant. */
function relevant(field: ConnectionField, state: Partial<ConnectionState>): boolean {
  if (field.startsWith('langfuse')) return state.observabilityProvider === 'langfuse';
  if (field.startsWith('braintrust')) return state.observabilityProvider === 'braintrust';
  if (field === 'observabilityCaptureContent') return state.observabilityProvider !== 'none';
  if (field === 'graphifyRepository') return state.graphProvider === 'graphify';
  if (field.startsWith('neo4j')) return state.graphProvider === 'neo4j';
  if (field.startsWith('falkor')) return state.graphProvider === 'falkordb';
  return true;
}

export function connectionHeaders(id: ConnectionId, state: Partial<ConnectionState>): Record<string, string> {
  if (id === 'model') return {};
  return Object.fromEntries((Object.entries(HEADERS[id]) as [ConnectionField, string][])
    .filter(([field]) => state[field] !== undefined && state[field] !== '' && relevant(field, state))
    .map(([field, header]) => [header, String(state[field])]));
}
/** The keys of the selected provider that hold a value. */
export const enteredSecrets = (id: ConnectionId, state: Partial<ConnectionState>): SecretField[] =>
  secretFields(id).filter((field) => state[field] && relevant(field, state));
