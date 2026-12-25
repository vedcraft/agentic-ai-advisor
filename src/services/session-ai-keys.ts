import { useModelSettingsStore } from '@/store/model-settings-store';

/** Send only the credentials needed by a first-party route. */
export function sessionAiKeyHeaders(scope: 'recommend' | 'research' | 'typesafe' | 'decision' | 'memory' | 'storage' | 'chat' | 'observe', state = useModelSettingsStore.getState()): Record<string, string> {
  if (scope === 'storage') return state.neonDatabaseUrl ? { 'x-neon-database-url': state.neonDatabaseUrl } : {};
  const entries: Array<[string, string]> = [['x-observability-provider', state.observabilityProvider]];
  if (state.observabilityProvider !== 'none') {
    entries.push(['x-observability-capture-content', String(state.observabilityCaptureContent)]);
    if (state.observabilityProvider === 'langfuse') {
      if (state.langfusePublicKey) entries.push(['x-langfuse-public-key', state.langfusePublicKey]);
      if (state.langfuseSecretKey) entries.push(['x-langfuse-secret-key', state.langfuseSecretKey]);
    } else {
      if (state.braintrustApiKey) entries.push(['x-braintrust-api-key', state.braintrustApiKey]);
      if (state.braintrustProjectId) entries.push(['x-braintrust-project-id', state.braintrustProjectId]);
    }
  }
  if (scope === 'research' && state.tavilyApiKey) entries.push(['x-tavily-api-key', state.tavilyApiKey]);
  if (['research', 'typesafe', 'decision', 'recommend'].includes(scope) && state.typesafeApiKey) entries.push(['x-typesafe-api-key', state.typesafeApiKey]);
  if (['memory', 'recommend', 'chat'].includes(scope) && state.mem0ApiKey) entries.push(['x-mem0-api-key', state.mem0ApiKey]);
  if (['memory', 'recommend', 'chat'].includes(scope) && state.mem0ProjectId) entries.push(['x-mem0-project-id', state.mem0ProjectId]);
  if (scope === 'chat') {
    entries.push(['x-ecg-provider', state.graphProvider]);
    if (state.graphMcpUrl) entries.push(['x-ecg-mcp-url', state.graphMcpUrl]);
    if (state.graphMcpToken) entries.push(['x-ecg-mcp-token', state.graphMcpToken]);
    if (state.graphMcpTool) entries.push(['x-ecg-mcp-tool', state.graphMcpTool]);
    if (state.graphProvider === 'graphify' && state.graphifyRepository) entries.push(['x-ecg-graphify-repository', state.graphifyRepository]);
    if (state.graphProvider === 'neo4j') {
      if (state.neo4jUri) entries.push(['x-neo4j-uri', state.neo4jUri]);
      if (state.neo4jUsername) entries.push(['x-neo4j-username', state.neo4jUsername]);
      if (state.neo4jPassword) entries.push(['x-neo4j-password', state.neo4jPassword]);
      if (state.neo4jDatabase) entries.push(['x-neo4j-database', state.neo4jDatabase]);
    }
    if (state.graphProvider === 'falkordb') {
      if (state.falkorUrl) entries.push(['x-falkordb-url', state.falkorUrl]);
      if (state.falkorGraph) entries.push(['x-falkordb-graph', state.falkorGraph]);
    }
  }
  if (['decision', 'recommend', 'research', 'typesafe'].includes(scope)) {
    if (state.decisionApiKey) entries.push(['x-decision-api-key', state.decisionApiKey]);
    if (state.decisionModel) entries.push(['x-decision-model', state.decisionModel]);
    if (state.decisionModelName) entries.push(['x-decision-model-name', state.decisionModelName]);
    if (state.decisionEndpoint) entries.push(['x-decision-endpoint', state.decisionEndpoint]);
    if (state.decisionDeployment) entries.push(['x-decision-deployment', state.decisionDeployment]);
  }
  return Object.fromEntries(entries);
}
