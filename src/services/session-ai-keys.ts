// SPDX-License-Identifier: Apache-2.0
// Browser side: builds the request headers carrying only the credentials a route needs.
import { useModelSettingsStore } from '@/store/model-settings-store';
import { WEB_SEARCH_IDS, type WebSearchProvider } from './web-search';
import { SAVED_KEYS_HEADER, connectionHeaders, enteredSecrets, rowKey, type ConnectionId } from './connections';

const SCOPES = {
  recommend: ['model', 'tracing', 'typesafe', 'mem0', 'decision'],
  research: ['tracing', 'tavily', 'typesafe', 'decision'],
  typesafe: ['tracing', 'typesafe', 'decision'],
  decision: ['tracing', 'typesafe', 'decision'],
  memory: ['tracing', 'mem0'],
  chat: ['model', 'tracing', 'mem0', 'graph', 'tavily', 'exa', 'parallel', 'firecrawl'],
  'factory-chat': ['model', 'tracing', 'mem0', 'tavily', 'exa', 'parallel', 'firecrawl'],
  'pod-run': ['model', 'tracing', 'mem0'],
  graph: ['graph'],
} satisfies Record<string, ConnectionId[]>;

/** Send only the credentials needed by a first-party route. Keys saved to the account are named, and filled in by the server. */
export function sessionAiKeyHeaders(scope: keyof typeof SCOPES | 'storage', state = useModelSettingsStore.getState()): Record<string, string> {
  if (scope === 'storage') return state.neonDatabaseUrl ? { 'x-neon-database-url': state.neonDatabaseUrl } : {};
  const headers: Record<string, string> = {};
  const references: string[] = [];
  if ((scope === 'chat' || scope === 'factory-chat') && state.webSearchProvider) headers['x-web-search-provider'] = state.webSearchProvider;
  for (const id of SCOPES[scope] as ConnectionId[]) {
    // The assistant needs only the search provider in use. Its key is optional, so a problem with it never blocks a chat.
    const search = (scope === 'chat' || scope === 'factory-chat') && WEB_SEARCH_IDS.includes(id as WebSearchProvider);
    if (search && (!state.searchWeb || (state.webSearchProvider && state.webSearchProvider !== id))) continue;
    Object.assign(headers, connectionHeaders(id, state));
    // A key typed in this session wins over the saved one.
    if (enteredSecrets(id, state).length) continue;
    // Before the server has said what is saved, a provider the user picked is still named; otherwise the latest key is used.
    const chosen = (id === 'model' && state.customized) || (id === 'decision' && state.decisionModel);
    if (!state.savedKeysKnown) references.push((chosen ? rowKey(id, state) : id) + '?');
    else if (state.savedKeys[id]?.length) references.push(rowKey(id, state) + (search ? '?' : ''));
  }
  if (references.length) headers[SAVED_KEYS_HEADER] = references.join(',');
  return headers;
}
