// SPDX-License-Identifier: Apache-2.0
// Tests for graph configuration and parsing.
import assert from 'node:assert/strict';
import test from 'node:test';
import { graphConfig, graphConfigured, normalizeGraphRows, parseGraphifyRepositories, wikiEntries, matchingWikiEntry, retrieveWikiDocument } from '../src/services/enterprise-context-graph.ts';

test('graph provider is disabled until selected and fully configured', () => {
  assert.equal(graphConfigured(graphConfig({ NEO4J_URI: 'neo4j+s://example', NEO4J_USERNAME: 'neo4j', NEO4J_PASSWORD: 'secret' })), false);
  assert.equal(graphConfigured(graphConfig({ ECG_PROVIDER: 'neo4j', NEO4J_URI: 'neo4j+s://example', NEO4J_USERNAME: 'neo4j', NEO4J_PASSWORD: 'secret' })), true);
  assert.equal(graphConfigured(graphConfig({ ECG_PROVIDER: 'falkordb', FALKORDB_URL: 'falkors://example' })), false);
  assert.equal(graphConfigured(graphConfig({ ECG_PROVIDER: 'graphify' })), false);
  assert.equal(graphConfigured(graphConfig({ ECG_PROVIDER: 'graphify', ECG_MCP_TOKEN: 'read-token' })), false);
  assert.equal(graphConfigured(graphConfig({ ECG_PROVIDER: 'graphify', ECG_MCP_TOKEN: 'read-token', ECG_GRAPHIFY_REPOSITORY: 'knowledge-base' })), true);
  assert.equal(graphConfig({ ECG_PROVIDER: 'graphify', ECG_MCP_TOKEN: 'read-token' }).mcpUrl, 'https://api.graphify.com/v1/mcp');
  const switched = graphConfig({ ECG_PROVIDER: 'falkordb', ECG_MCP_URL: 'https://api.graphify.com/v1/mcp', ECG_MCP_TOOL: 'query_graph', ECG_MCP_TOKEN: 'old-graphify-token', FALKORDB_URL: 'falkors://localhost:6379', FALKORDB_GRAPH: 'enterprise' });
  assert.equal(switched.mcpUrl, undefined);
  assert.equal(switched.mcpToken, undefined);
  assert.equal(graphConfigured(switched), true);
});

test('Graphify repository discovery parses the MCP response', () => {
  assert.deepEqual(parseGraphifyRepositories([{ type: 'text', text: JSON.stringify({ repositories: [{ repositoryId: 'repo-1', fullName: 'org/knowledge-base', queryable: true }] }) }]), [{ repositoryId: 'repo-1', fullName: 'org/knowledge-base', queryable: true, webUrl: undefined, defaultBranch: undefined }]);
});

test('wiki navigation resolves a titled architecture page without a fixed path', async () => {
  const navigation = "nav:\n  - 3. Architecture:\n    - 3.2.2 Agentic Architectural Patterns (Arsanjani & Bustos): 'DesignPatterns/arsanjani-patterns.md'\n    - 3.2.1 Agentic Design Patterns by OpenAI: 'DesignPatterns/openai-patterns.md'";
  const entries = wikiEntries(navigation);
  assert.equal(matchingWikiEntry('check Agentic Architectural Patterns', entries)?.path, 'DesignPatterns/arsanjani-patterns.md');
  assert.equal(matchingWikiEntry('How do Agentic Architectural Patterns apply to our example platform?', entries)?.path, 'DesignPatterns/arsanjani-patterns.md');
  const calls: string[] = [];
  const fact = await retrieveWikiDocument('check Agentic Architectural Patterns', { repositoryId: 'repo-1', fullName: 'org/knowledge-base', queryable: true }, async (input) => {
    calls.push(String(input));
    return new Response(calls.length === 1 ? navigation : '# Agentic Architectural Patterns\n## Agent Router\nThe router maps intent to agent capability.');
  });
  assert.equal(fact?.title, 'Agentic Architectural Patterns (Arsanjani & Bustos)');
  assert.match(fact?.detail || '', /Agent Router/);
  assert.equal(fact?.source, 'https://github.com/org/knowledge-base/blob/main/docs/DesignPatterns/arsanjani-patterns.md');
});

test('graph rows preserve relationships and reference URLs', () => {
  assert.deepEqual(normalizeGraphRows([{ node: { labels: ['Practice'], properties: { name: 'Human approval', description: 'Require approval before material actions', sourceUrl: 'https://example.com/practice' } }, relation: { relationshipType: 'GOVERNS' }, neighbor: { properties: { title: 'Agent workflow' } } }]), [{
    title: 'Human approval', detail: 'Require approval before material actions', relation: 'GOVERNS', related: 'Agent workflow', source: 'https://example.com/practice', labels: ['Practice'],
  }]);
});

test('custom graph destinations cannot inherit deployment credentials', () => {
  const graph = graphConfig({
    ECG_PROVIDER: 'graphify', ECG_MCP_TOKEN: 'fixture',
    NEO4J_URI: 'neo4j+s://deployment.example', NEO4J_PASSWORD: 'fixture',
  }, { mcpUrl: 'https://session.example', neo4jUri: 'neo4j+s://session.example' });
  assert.equal(graph.mcpToken, undefined);
  assert.equal(graph.neo4jPassword, undefined);
});
