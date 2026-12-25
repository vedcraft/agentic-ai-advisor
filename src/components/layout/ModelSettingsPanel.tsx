'use client';

import { useEffect, useState } from 'react';
import { useModelSettingsStore } from '@/store/model-settings-store';
import type { PortfolioProvider, PublicProviderConfig } from '@/services/provider-config';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import type { GraphifyRepository } from '@/services/enterprise-context-graph';

const providerLabels: Record<PortfolioProvider, string> = {
  openai: 'OpenAI', gemini: 'Google Gemini', 'azure-openai': 'Azure OpenAI', bedrock: 'Amazon Bedrock',
};
const integrations = [
  { key: 'tavilyApiKey', label: 'Tavily search', status: 'tavily', input: 'API key' },
  { key: 'typesafeApiKey', label: 'TypeSafe / Jev', status: 'typesafe', input: 'API key' },
  { key: 'mem0ApiKey', label: 'Mem0 memory', status: 'mem0', input: 'API key' },
  { key: 'neonDatabaseUrl', label: 'Neon Postgres', status: 'neon', input: 'Connection URL' },
  { key: 'decisionApiKey', label: 'Decision model', status: 'decision', input: 'API key' },
] as const;
type IntegrationKey = typeof integrations[number]['key'];

export function ModelSettingsPanel() {
  const settings = useModelSettingsStore();
  const [integrationModes, setIntegrationModes] = useState<Partial<Record<IntegrationKey, 'server' | 'custom'>>>({});
  const [mem0Status, setMem0Status] = useState<'ready' | 'disabled' | 'unavailable' | 'project-mismatch' | null>(null);
  const [graphifyRepositories, setGraphifyRepositories] = useState<GraphifyRepository[]>([]);
  const [graphifyError, setGraphifyError] = useState('');

  useEffect(() => {
    let active = true;
    void fetch('/api/advisor/provider-config')
      .then(async (response) => {
        if (!response.ok) throw new Error('Provider settings unavailable');
        return response.json() as Promise<PublicProviderConfig>;
      })
      .then((config) => { if (active) useModelSettingsStore.getState().applyConfig(config); })
      .catch(() => { if (active) useModelSettingsStore.getState().applyConfig({ configured: false, provider: 'openai', modelId: 'gpt-4.1-mini' }); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!settings.open || !settings.loaded) return;
    const controller = new AbortController();
    void fetch('/api/advisor/memory', { headers: sessionAiKeyHeaders('memory'), signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Mem0 status unavailable');
        return response.json() as Promise<{ status: 'ready' | 'disabled' | 'unavailable' | 'project-mismatch' }>;
      })
      .then((result) => { if (!controller.signal.aborted) setMem0Status(result.status); })
      .catch(() => { if (!controller.signal.aborted) setMem0Status('unavailable'); });
    return () => controller.abort();
  }, [settings.open, settings.loaded, settings.mem0ApiKey, settings.mem0ProjectId]);

  useEffect(() => {
    if (!settings.open || settings.graphProvider !== 'graphify') return;
    const controller = new AbortController();
    const headers: Record<string, string> = {};
    if (settings.graphMcpToken) headers['x-ecg-mcp-token'] = settings.graphMcpToken;
    if (settings.graphMcpUrl) headers['x-ecg-mcp-url'] = settings.graphMcpUrl;
    void fetch('/api/advisor/graphify-repositories', { headers, signal: controller.signal })
      .then(async (response) => {
        const body = await response.json() as { repositories?: GraphifyRepository[]; error?: string };
        if (!response.ok) throw new Error(body.error || 'Graphify repositories are unavailable.');
        return body.repositories || [];
      })
      .then((repositories) => {
        if (controller.signal.aborted) return;
        setGraphifyRepositories(repositories.filter((repository) => repository.queryable));
        setGraphifyError('');
        const current = useModelSettingsStore.getState().graphifyRepository.toLowerCase();
        const match = repositories.find((repository) => repository.repositoryId.toLowerCase() === current || repository.fullName.toLowerCase() === current || repository.fullName.toLowerCase().endsWith('/' + current));
        if (match && current && current !== match.repositoryId.toLowerCase()) useModelSettingsStore.getState().setIntegration('graphifyRepository', match.repositoryId);
      })
      .catch((error) => { if (!controller.signal.aborted) { setGraphifyRepositories([]); setGraphifyError(error instanceof Error ? error.message : 'Graphify repositories are unavailable.'); } });
    return () => controller.abort();
  }, [settings.open, settings.graphProvider, settings.graphMcpToken, settings.graphMcpUrl]);

  if (!settings.open) return null;
  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 print:hidden" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) settings.closeSettings(); }}>
    <section role="dialog" aria-modal="true" aria-label="Settings" className="max-h-[min(700px,90vh)] w-full max-w-[620px] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-2xl sm:p-7">
      <div className="flex items-start justify-between gap-4"><div><p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">AI and integrations</p><h2 className="mt-1 font-[family-name:var(--font-heading)] text-[24px] font-semibold">Settings</h2></div><button type="button" onClick={settings.closeSettings} aria-label="Close settings" className="rounded-full border border-[var(--color-border)] px-2.5 py-1 text-lg">×</button></div>
      <p className="mt-3 text-sm leading-6 text-[var(--color-text-secondary)]">These settings create tailored business cases. Server credentials are used automatically when available. A key entered here is held only in this page’s memory: it is not saved to browser storage or our database, is sent to this app’s server only to call your provider, and is cleared when you reload, close the tab or open a saved workspace.</p>
      {settings.loaded && settings.configured && !settings.customized && <p className="mt-4 rounded-lg bg-[var(--color-primary-bg)] px-3 py-2 text-xs font-medium text-[var(--color-primary)]">Server configured: {providerLabels[settings.provider]} · {settings.modelId}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-semibold">Provider<select value={settings.provider} onChange={(event) => settings.setProvider(event.target.value as PortfolioProvider)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal"><option value="openai">OpenAI</option><option value="azure-openai">Azure OpenAI</option><option value="gemini">Google Gemini</option><option value="bedrock">Amazon Bedrock</option></select></label>
        <label className="text-xs font-semibold">{settings.provider === 'azure-openai' ? 'Azure deployment' : 'Model ID'}<input value={settings.modelId} onChange={(event) => settings.setModelId(event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
        <label className="text-xs font-semibold">{settings.provider === 'bedrock' ? 'Bedrock API key' : 'API key'} <span className="font-normal text-[var(--color-text-muted)]">(optional if set on server)</span><input type="password" autoComplete="off" value={settings.credential} onChange={(event) => settings.setCredential(event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
        {settings.provider === 'bedrock' && <label className="text-xs font-semibold">AWS region<input value={settings.region} onChange={(event) => settings.setRegion(event.target.value)} placeholder="us-east-1" className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>}
        {settings.provider === 'azure-openai' && <label className="text-xs font-semibold">Azure endpoint <span className="font-normal text-[var(--color-text-muted)]">(optional if set on server)</span><input value={settings.endpoint} onChange={(event) => settings.setEndpoint(event.target.value)} placeholder="https://your-resource.openai.azure.com" className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>}
      </div>
      <div className="mt-7 border-t border-[var(--color-border)] pt-5">
        <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">AI observability</h3>
        <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">Trace advisor agents, tools, model calls, and decision judgments. Credentials configured on the server are used by default.</p>
        <label className="mt-4 block text-xs font-semibold">Trace provider<select value={settings.observabilityProvider} onChange={(event) => settings.setIntegration('observabilityProvider', event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal"><option value="none">Disabled</option><option value="langfuse">Langfuse Cloud (US){settings.serverObservability.langfuse ? ' · configured on server' : ''}</option><option value="braintrust">Braintrust Cloud{settings.serverObservability.braintrust ? ' · configured on server' : ''}</option></select></label>
        {settings.observabilityProvider === 'langfuse' && <div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold">Public key <span className="font-normal text-[var(--color-text-muted)]">(optional if set on server)</span><input type="password" autoComplete="off" value={settings.langfusePublicKey} onChange={(event) => settings.setIntegration('langfusePublicKey', event.target.value)} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label><label className="text-xs font-semibold">Secret key <span className="font-normal text-[var(--color-text-muted)]">(optional if set on server)</span><input type="password" autoComplete="off" value={settings.langfuseSecretKey} onChange={(event) => settings.setIntegration('langfuseSecretKey', event.target.value)} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label><p className="text-[11px] text-[var(--color-text-secondary)] sm:col-span-2">Endpoint: us.cloud.langfuse.com. The key pair selects the Langfuse project.</p></div>}
        {settings.observabilityProvider === 'braintrust' && <div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold">{settings.provider === 'bedrock' ? 'Bedrock API key' : 'API key'} <span className="font-normal text-[var(--color-text-muted)]">(optional if set on server)</span><input type="password" autoComplete="off" value={settings.braintrustApiKey} onChange={(event) => settings.setIntegration('braintrustApiKey', event.target.value)} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label><label className="text-xs font-semibold">Project ID<input value={settings.braintrustProjectId} onChange={(event) => settings.setIntegration('braintrustProjectId', event.target.value)} placeholder="Braintrust project ID" className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label></div>}
        {settings.observabilityProvider !== 'none' && <label className="mt-3 flex items-center gap-2 text-xs"><input type="checkbox" checked={settings.observabilityCaptureContent} onChange={(event) => settings.setObservabilityCaptureContent(event.target.checked)} />Capture prompt and response content in cloud traces</label>}
      </div>
      <div className="mt-7 border-t border-[var(--color-border)] pt-5">
        <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">Optional integrations</h3>
        <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">Choose server configuration or provide your own credential. Values entered here stay in this browser session and are sent to this app only when the integration is used.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {integrations.map(({ key, label, status, input }) => {
            const mode = integrationModes[key] ?? (settings[key] ? 'custom' : 'server');
            return <div key={key} className="text-xs font-semibold">
              <label htmlFor={`integration-${key}`}>{label}</label>
              <select id={`integration-${key}`} value={mode} onChange={(event) => {
                const next = event.target.value as 'server' | 'custom';
                setIntegrationModes((current) => ({ ...current, [key]: next }));
                if (next === 'server') settings.setIntegration(key, '');
              }} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal">
                <option value="server">{settings.serverIntegrations[status] ? 'Use server configuration' : 'Not configured on server'}</option>
                <option value="custom">{key === 'neonDatabaseUrl' ? 'Provide connection URL' : 'Provide API key'}</option>
              </select>
              {mode === 'custom' && <label className="mt-2 block font-normal">{input}<input type="password" autoComplete="off" value={settings[key]} onChange={(event) => settings.setIntegration(key, event.target.value)} placeholder={key === 'neonDatabaseUrl' ? 'postgresql://…neon.tech/…' : `Enter ${label} API key`} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm" /></label>}
            </div>;
          })}
          <label className="text-xs font-semibold">Mem0 project ID<input value={settings.mem0ProjectId} onChange={(event) => settings.setIntegration('mem0ProjectId', event.target.value)} placeholder="proj_…" className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /><span className="mt-1 block text-[10px] font-normal leading-4 text-[var(--color-text-muted)]">The API key must belong to this project. Its ID alone cannot switch projects.</span></label>
          {mem0Status && <p role="status" className={`rounded-lg px-3 py-2 text-xs sm:col-span-2 ${mem0Status === 'project-mismatch' ? 'bg-amber-50 text-amber-900' : 'bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]'}`}>{mem0Status === 'project-mismatch' ? 'Mem0 key belongs to another project. Select “Provide API key” under Mem0 memory and enter a key for this project.' : mem0Status === 'ready' ? 'Mem0 project verified.' : mem0Status === 'disabled' ? 'Mem0 is not configured.' : 'Mem0 project check is unavailable.'}</p>}
          <label className="text-xs font-semibold">Decision provider<select value={settings.decisionModel} onChange={(event) => settings.setIntegration('decisionModel', event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal"><option value="">Server default</option><option value="jev">Jev (TypeSafe)</option><option value="microsoft-decision-1">Microsoft Decision-1</option></select></label>
          {settings.decisionModel === 'microsoft-decision-1' && <><label className="text-xs font-semibold">Foundry endpoint<input value={settings.decisionEndpoint} onChange={(event) => settings.setIntegration('decisionEndpoint', event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label><label className="text-xs font-semibold">Decision deployment<input value={settings.decisionDeployment} onChange={(event) => settings.setIntegration('decisionDeployment', event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label></>}
        </div>
      </div>
      <div className="mt-7 border-t border-[var(--color-border)] pt-5">
        <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">Enterprise Context Graph</h3>
        <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">The Advisor Assistant can read your architecture and practice knowledge graph. Choose one provider. Connection values entered here stay in this browser session; server configuration is used when fields are empty.</p>
        <label className="mt-4 block text-xs font-semibold">Graph provider<select value={settings.graphProvider} onChange={(event) => settings.setIntegration('graphProvider', event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal"><option value="none">Disabled</option><option value="graphify">Graphify Cloud {settings.serverIntegrations.graphify ? '· configured on server' : ''}</option><option value="falkordb">FalkorDB {settings.serverIntegrations.falkordb ? '· configured on server' : ''}</option><option value="neo4j">Neo4j AuraDB {settings.serverIntegrations.neo4j ? '· configured on server' : ''}</option></select></label>
        {settings.graphProvider !== 'none' && <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold">MCP endpoint <span className="font-normal text-[var(--color-text-muted)]">{settings.graphProvider === 'graphify' ? '(Graphify hosted endpoint by default)' : '(optional; uses MCP when set)'}</span><input value={settings.graphMcpUrl} onChange={(event) => settings.setIntegration('graphMcpUrl', event.target.value)} placeholder={settings.graphProvider === 'graphify' ? 'https://api.graphify.com/v1/mcp' : 'https://your-graph-mcp.example/mcp'} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
          <label className="text-xs font-semibold">MCP tool name <span className="font-normal text-[var(--color-text-muted)]">{settings.graphProvider === 'graphify' ? '(query_graph by default)' : '(required for MCP)'}</span><input value={settings.graphMcpTool} onChange={(event) => settings.setIntegration('graphMcpTool', event.target.value)} placeholder={settings.graphProvider === 'graphify' ? 'query_graph' : 'read_neo4j_cypher'} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
          <label className="text-xs font-semibold sm:col-span-2">MCP access token <span className="font-normal text-[var(--color-text-muted)]">(optional if configured on server)</span><input type="password" autoComplete="off" value={settings.graphMcpToken} onChange={(event) => settings.setIntegration('graphMcpToken', event.target.value)} placeholder="Read-scoped Graphify key or MCP bearer token" className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
        </div>}
        {settings.graphProvider === 'graphify' && <p className="mt-2 text-[11px] leading-5 text-[var(--color-text-secondary)]">Graphify Cloud uses its hosted MCP graph. Provide a read-scoped access token here or configure ECG_MCP_TOKEN on the server.</p>}
        {settings.graphProvider === 'graphify' && <div className="mt-3"><label className="text-xs font-semibold">Graphify repository<select value={settings.graphifyRepository} onChange={(event) => settings.setIntegration('graphifyRepository', event.target.value)} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal"><option value="">Choose a repository</option>{settings.graphifyRepository && !graphifyRepositories.some((repository) => repository.repositoryId === settings.graphifyRepository) && <option value={settings.graphifyRepository}>{settings.graphifyRepository}</option>}{graphifyRepositories.map((repository) => <option key={repository.repositoryId} value={repository.repositoryId}>{repository.fullName}</option>)}</select></label>{graphifyError && <p role="status" className="mt-2 text-[11px] text-amber-700">{graphifyError}</p>}<p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Choose the indexed repository that contains your agentic AI knowledge graph.</p></div>}
        {settings.graphProvider === 'neo4j' && <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold">Neo4j URI<input value={settings.neo4jUri} onChange={(event) => settings.setIntegration('neo4jUri', event.target.value)} placeholder="neo4j+s://…databases.neo4j.io" className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
          <label className="text-xs font-semibold">Database<input value={settings.neo4jDatabase} onChange={(event) => settings.setIntegration('neo4jDatabase', event.target.value)} placeholder="neo4j" className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
          <label className="text-xs font-semibold">Username<input value={settings.neo4jUsername} onChange={(event) => settings.setIntegration('neo4jUsername', event.target.value)} placeholder="neo4j" className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
          <label className="text-xs font-semibold">Password<input type="password" autoComplete="off" value={settings.neo4jPassword} onChange={(event) => settings.setIntegration('neo4jPassword', event.target.value)} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
        </div>}
        {settings.graphProvider === 'falkordb' && <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold">FalkorDB URL<input type="password" autoComplete="off" value={settings.falkorUrl} onChange={(event) => settings.setIntegration('falkorUrl', event.target.value)} placeholder="falkors://user:password@host:port" className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
          <label className="text-xs font-semibold">Graph name<input value={settings.falkorGraph} onChange={(event) => settings.setIntegration('falkorGraph', event.target.value)} placeholder="enterprise-context" className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal" /></label>
        </div>}
      </div>
      <div className="mt-6 flex justify-end"><button type="button" onClick={settings.closeSettings} className="rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white">Done</button></div>
    </section>
  </div>;
}
