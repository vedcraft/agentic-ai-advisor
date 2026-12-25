import { useModelSettingsStore } from '@/store/model-settings-store';
import { SAVED_KEYS_HEADER, connectionHeaders, enteredSecrets, type ConnectionId } from './connections';

const SCOPES = {
  recommend: ['model', 'tracing', 'typesafe', 'mem0', 'decision'],
  research: ['tracing', 'tavily', 'typesafe', 'decision'],
  typesafe: ['tracing', 'typesafe', 'decision'],
  decision: ['tracing', 'typesafe', 'decision'],
  memory: ['tracing', 'mem0'],
  chat: ['model', 'tracing', 'mem0', 'graph'],
  'factory-chat': ['model', 'tracing', 'mem0'],
  'pod-run': ['model', 'tracing'],
  graph: ['graph'],
} satisfies Record<string, ConnectionId[]>;

/** Send only the credentials needed by a first-party route. Keys saved to the account are named, and filled in by the server. */
export function sessionAiKeyHeaders(scope: keyof typeof SCOPES | 'storage', state = useModelSettingsStore.getState()): Record<string, string> {
  if (scope === 'storage') return state.neonDatabaseUrl ? { 'x-neon-database-url': state.neonDatabaseUrl } : {};
  const headers: Record<string, string> = {};
  const references: string[] = [];
  for (const id of SCOPES[scope] as ConnectionId[]) {
    Object.assign(headers, connectionHeaders(id, state));
    // A key typed in this session wins over the saved one.
    if (enteredSecrets(id, state).length) continue;
    if (!state.savedKeysKnown) references.push(id + '?');
    else if (state.savedKeys[id]?.length) references.push(id);
  }
  if (references.length) headers[SAVED_KEYS_HEADER] = references.join(',');
  return headers;
}
