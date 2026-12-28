// SPDX-License-Identifier: Apache-2.0
// Settings panel for model, decision, search, memory, graph and tracing connections.
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { createSettingsDraft, draftWithSavedKeys, hasOwnModelKey, leaveSettings, savedKeysChange, unsavedSettings, useModelSettingsStore } from '@/store/model-settings-store';
import { SHARED_KEY_PROVIDERS, isSharedKeyProvider, type PortfolioProvider, type PublicProviderConfig } from '@/services/provider-config';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import type { GraphifyRepository } from '@/services/enterprise-context-graph';
import { DECISION_PROVIDERS, type DecisionModelId } from '@/services/decision-providers';
import type { ConnectionId, SavedKeys, SecretField } from '@/services/connections';
import { PROMPT_IDS, promptChanges, promptProblems } from '@/services/prompts';
import { KeyStorageSection } from './KeyStorageSection';
import { PromptSettingsSection } from './PromptSettingsSection';
import { SharedKeyMessage } from './SharedKeyNotice';
import { ThemeToggle } from './ThemeToggle';
import { WEB_SEARCH_IDS, WEB_SEARCH_PROVIDERS } from '@/services/web-search';

const providerLabels: Record<PortfolioProvider, string> = {
  openai: 'OpenAI', gemini: 'Google Gemini', 'azure-openai': 'Azure OpenAI', bedrock: 'Amazon Bedrock', groq: 'Groq', openrouter: 'OpenRouter',
};
const integrations = [
  { key: 'typesafeApiKey', label: 'TypeSafe / Jev', status: 'typesafe', input: 'API key', connection: 'typesafe' },
  { key: 'neonDatabaseUrl', label: 'Neon Postgres', status: 'neon', input: 'Connection URL', connection: null },
  { key: 'mem0ApiKey', label: 'Mem0 memory', status: 'mem0', input: 'API key', connection: 'mem0' },
] as const;
const searchCredentials = WEB_SEARCH_IDS.map((id) => ({ key: WEB_SEARCH_PROVIDERS[id].keyField, label: `${WEB_SEARCH_PROVIDERS[id].label} search`, status: id, input: 'API key', connection: id }));
type Credential = typeof integrations[number] | typeof searchCredentials[number];
type IntegrationKey = Credential['key'];

const traceLabels = { none: 'Disabled', langfuse: 'Langfuse', braintrust: 'Braintrust' };
const graphLabels = { none: 'Disabled', graphify: 'Graphify Cloud', falkordb: 'FalkorDB', neo4j: 'Neo4j AuraDB' };

const control = 'mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-xs font-normal text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]';
const field = 'block text-xs font-medium';
const hint = 'font-normal text-[var(--color-text-secondary)]';
const card = 'rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-sm scroll-mt-4';
const inset = 'rounded-xl border border-[var(--color-border-light)] bg-[var(--color-background)] p-4';
const title = 'font-[family-name:var(--font-heading)] text-[17px] font-semibold';
const lead = 'mt-1 text-sm leading-6 text-[var(--color-text-secondary)]';
const button = 'rounded-lg border px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]';

function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'info' | 'success'; children: ReactNode }) {
  const tones = {
    neutral: 'border-[var(--color-border-light)] text-[var(--color-text-secondary)]',
    info: 'border-transparent bg-[var(--color-primary-bg)]',
    success: 'border-transparent bg-[var(--color-success-bg)]',
  };
  return <span role="status" className={`shrink-0 rounded-full border px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.1em] ${tones[tone]}`}>{children}</span>;
}

export function ModelSettingsPanel({ demo }: { demo?: boolean }) {
  const open = useModelSettingsStore((state) => state.open);
  const loaded = useModelSettingsStore((state) => state.loaded);
  const panel = useRef<HTMLDivElement>(null);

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
    const element = panel.current;
    if (!open || !element) return;
    const close = () => { leaveSettings(); };
    const onKey = (event: KeyboardEvent) => {
      // Escape on a dropdown dismisses the dropdown, not the page.
      if (event.key === 'Escape' && !(event.target instanceof HTMLSelectElement)) close();
    };
    const previous = document.activeElement as HTMLElement | null;
    // Keep the header usable but take the covered page out of the tab order.
    const covered = [...(element.parentElement?.children ?? [])].filter((child) => child !== element && child.tagName !== 'HEADER' && !child.hasAttribute('inert'));
    covered.forEach((child) => child.setAttribute('inert', ''));
    element.focus();
    document.addEventListener('keydown', onKey);
    window.addEventListener('popstate', close);
    return () => {
      covered.forEach((child) => child.removeAttribute('inert'));
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', close);
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;
  return <div ref={panel} tabIndex={-1} role="dialog" aria-label="Settings" className="fixed inset-x-0 bottom-0 top-14 z-[80] overflow-y-auto overscroll-contain bg-[var(--color-background)] text-[var(--color-text-primary)] focus:outline-none print:hidden">
    {loaded ? <SettingsForm demo={demo} /> : <p role="status" className="p-10 text-center text-sm">Loading settings…</p>}
  </div>;
}

/** Mounted only while Settings is open, so leaving any way but Save drops the edits. Only Cancel does so without asking. */
function SettingsForm({ demo }: { demo?: boolean }) {
  const [draft] = useState(createSettingsDraft);
  // Compare edits with what the account has, as this form knows it: the store can reload while it is open, and a difference there is not an edit.
  const [accountPrompts, setAccountPrompts] = useState(() => useModelSettingsStore.getState().prompts);
  const [opened] = useState(() => useModelSettingsStore.getState());
  const settings = useStore(draft);
  const unsaved = unsavedSettings(opened, settings) || Object.keys(promptChanges(accountPrompts, settings.prompts)).length > 0;
  useEffect(() => {
    useModelSettingsStore.setState({ unsaved });
    if (!unsaved) return;
    // The browser asks before a reload, a closed tab or signing out.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => { window.removeEventListener('beforeunload', warn); useModelSettingsStore.setState({ unsaved: false }); };
  }, [unsaved]);
  const closeSettings = useModelSettingsStore((state) => state.closeSettings);
  const saveSettings = useModelSettingsStore((state) => state.saveSettings);
  const [integrationModes, setIntegrationModes] = useState<Partial<Record<IntegrationKey, 'server' | 'custom'>>>({});
  const [mem0Result, setMem0Result] = useState<{ key: string; status: 'ready' | 'disabled' | 'unavailable' | 'project-mismatch' } | null>(null);
  const [graphifyRepositories, setGraphifyRepositories] = useState<GraphifyRepository[]>([]);
  const [graphifyError, setGraphifyError] = useState('');
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const storedCount = useModelSettingsStore((state) => Object.keys(state.savedRows).length + state.unreadableKeys.length);
  const needsConsent = useModelSettingsStore((state) => state.keyStorage !== 'account');
  const [showKey, setShowKey] = useState(false);
  const [section, setSection] = useState(settings.pinnedPrompt ? 'settings-prompts' : 'settings-model');
  // Opened by pinning a registry prompt: go straight to it.
  useEffect(() => { if (draft.getState().pinnedPrompt) document.getElementById('settings-prompts')?.scrollIntoView({ block: 'start' }); }, [draft]);
  // A status only counts for the key and project it was checked against.
  const mem0Key = JSON.stringify([settings.mem0ApiKey, settings.mem0ProjectId, settings.savedKeys.mem0]);
  const mem0Status = mem0Result?.key === mem0Key ? mem0Result.status : null;

  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/advisor/memory', { headers: sessionAiKeyHeaders('memory', draft.getState()), signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Mem0 status unavailable');
        return response.json() as Promise<{ status: 'ready' | 'disabled' | 'unavailable' | 'project-mismatch' }>;
      })
      .then((result) => { if (!controller.signal.aborted) setMem0Result({ key: mem0Key, status: result.status }); })
      .catch(() => { if (!controller.signal.aborted) setMem0Result({ key: mem0Key, status: 'unavailable' }); });
    return () => controller.abort();
  }, [draft, mem0Key]);

  useEffect(() => {
    if (settings.graphProvider !== 'graphify') return;
    const controller = new AbortController();
    void fetch('/api/advisor/graphify-repositories', { headers: sessionAiKeyHeaders('graph', draft.getState()), signal: controller.signal })
      .then(async (response) => {
        const body = await response.json() as { repositories?: GraphifyRepository[]; error?: string };
        if (!response.ok) throw new Error(body.error || 'Graphify repositories are unavailable.');
        return body.repositories || [];
      })
      .then((repositories) => {
        if (controller.signal.aborted) return;
        setGraphifyRepositories(repositories.filter((repository) => repository.queryable));
        setGraphifyError('');
        const current = draft.getState().graphifyRepository.toLowerCase();
        const match = repositories.find((repository) => repository.repositoryId.toLowerCase() === current || repository.fullName.toLowerCase() === current || repository.fullName.toLowerCase().endsWith('/' + current));
        if (match && current && current !== match.repositoryId.toLowerCase()) draft.getState().setIntegration('graphifyRepository', match.repositoryId);
      })
      .catch((error) => { if (!controller.signal.aborted) { setGraphifyRepositories([]); setGraphifyError(error instanceof Error ? error.message : 'Graphify repositories are unavailable.'); } });
    return () => controller.abort();
  }, [draft, settings.graphProvider, settings.graphMcpToken, settings.graphMcpUrl, settings.savedKeys.graph]);

  const isSaved = ({ connection }: Credential) => Boolean(connection && settings.savedKeys[connection]);
  const savedPlaceholder = 'Saved to your account. Paste a key to replace it';
  const placeholderFor = (connection: 'graph' | 'tracing', field: SecretField, otherwise?: string) => settings.savedKeys[connection]?.includes(field) ? savedPlaceholder : otherwise;
  const modeOf = (item: Credential) => integrationModes[item.key] ?? (settings[item.key] || isSaved(item) ? 'custom' : 'server');
  // An empty custom field still falls back to the server credential.
  const isActive = (item: Credential) => Boolean(settings[item.key]) || isSaved(item) || settings.serverIntegrations[item.status];
  const activeCount = integrations.filter(isActive).length;

  /** A saved key stays per provider until it is cleared here or in the list above. */
  const clearSaved = (connection: ConnectionId, name: string) => <button type="button" onClick={() => settings.forgetSavedKey(connection)} className="mt-2 text-xs font-medium text-[var(--color-primary)] underline">Clear saved {name}</button>;

  function badge(item: Credential) {
    if (!isActive(item)) return <Badge>Not configured</Badge>;
    if (item.key === 'mem0ApiKey') {
      if (!mem0Status) return <Badge>Checking</Badge>;
      if (mem0Status === 'ready') return <Badge tone="success">Project verified</Badge>;
      return <Badge>{mem0Status === 'project-mismatch' ? 'Project mismatch' : mem0Status === 'disabled' ? 'Not configured' : 'Check unavailable'}</Badge>;
    }
    return <Badge tone="info">{settings[item.key] ? 'Session key' : isSaved(item) ? 'Saved key' : 'Server active'}</Badge>;
  }

  function credential(item: Credential, label: string) {
    const { key, status, input } = item;
    const mode = modeOf(item);
    return <div className="text-xs font-medium">
      <label htmlFor={`integration-${key}`} className={hint}>{label}</label>
      <select id={`integration-${key}`} value={mode} onChange={(event) => {
        const next = event.target.value as 'server' | 'custom';
        setIntegrationModes((current) => ({ ...current, [key]: next }));
        if (next === 'server') { settings.setIntegration(key, ''); if (item.connection) settings.forgetSavedKey(item.connection); }
      }} className={control}>
        <option value="server">{settings.serverIntegrations[status] ? 'Use server configuration' : 'Not configured on server'}</option>
        <option value="custom">{key === 'neonDatabaseUrl' ? 'Provide connection URL' : 'Provide API key'}</option>
      </select>
      {mode === 'custom' && <label className="mt-2 block font-normal">{input}<input type="password" autoComplete="off" value={settings[key]} onChange={(event) => settings.setIntegration(key, event.target.value)} placeholder={key === 'neonDatabaseUrl' ? 'postgresql://…neon.tech/…' : isSaved(item) ? savedPlaceholder : `Enter ${input}`} className={control} /></label>}
      {item.connection && isSaved(item) && clearSaved(item.connection, 'key')}
    </div>;
  }

  // Groq and OpenRouter offer a short model list to the user's own key, and none on the shared one.
  const compatible = isSharedKeyProvider(settings.provider) ? settings.provider : null;
  const onSharedKey = Boolean(compatible && settings.configured && !hasOwnModelKey(settings));
  const serverModel = settings.serverProviders[settings.provider]?.modelId;
  const listedModels = compatible ? [...new Set<string>([...SHARED_KEY_PROVIDERS[compatible].models, ...(serverModel ? [serverModel] : [])])] : [];
  const selectedModel = !compatible || (!onSharedKey && listedModels.includes(settings.modelId)) ? settings.modelId : serverModel ?? SHARED_KEY_PROVIDERS[compatible].defaultModel;
  // What "Automatic" picks, in the server's order: the user's own key first, then a server one.
  const automatic = searchCredentials.find((item) => settings[item.key] || isSaved(item)) ?? searchCredentials.find(isActive) ?? searchCredentials[0];
  const searching = searchCredentials.find((item) => item.status === settings.webSearchProvider) ?? automatic;
  const rail = [
    { id: 'settings-model', label: 'Model & Decision', status: selectedModel || providerLabels[settings.provider] },
    { id: 'settings-integrations', label: 'Integrations', status: `${activeCount} active · ${integrations.length - activeCount} unset` },
    { id: 'settings-search', label: 'Web Search', status: isActive(searching) ? WEB_SEARCH_PROVIDERS[searching.status].label : 'Not configured' },
    { id: 'settings-observability', label: 'Observability', status: traceLabels[settings.observabilityProvider] },
    { id: 'settings-graph', label: 'Context Graph', status: graphLabels[settings.graphProvider] },
    { id: 'settings-prompts', label: 'Prompts', status: Object.keys(settings.prompts).length ? `${Object.keys(settings.prompts).length} of ${PROMPT_IDS.length} changed` : 'App defaults' },
  ];
  const decisionModels: readonly string[] = settings.decisionModel ? DECISION_PROVIDERS[settings.decisionModel].models : [];
  const activeDecision = settings.decisionModel || settings.decisionDefault;
  const ownDecisionKey = Boolean(settings.decisionApiKey || settings.savedKeys.decision);
  const sharedDecision = activeDecision === 'openrouter' && !ownDecisionKey && settings.decisionServerKeys.includes('openrouter');
  const tracing = settings.observabilityProvider !== 'none';
  const graphing = settings.graphProvider !== 'none';
  const sideBySide = !tracing && !graphing;

  /** Keys go to the account first, so a failure leaves the form open and nothing half-applied. */
  const save = async () => {
    const current = draft.getState();
    const prompts = promptChanges(accountPrompts, current.prompts);
    // Only prompts changed here can block saving. An older edit that a release made invalid is already ignored by the server.
    if (PROMPT_IDS.some((id) => typeof prompts[id] === 'string' && promptProblems(id, prompts[id]).length)) {
      setSaveError('Fix or reset the application prompts marked “Needs fixing”, then save again.');
      return;
    }
    if (current.keyStorage === 'account' && needsConsent && !consent) {
      setSaveError('Confirm that you want your keys saved to your account, or choose “This browser session only”.');
      return;
    }
    const change = current.savingAvailable ? savedKeysChange(current) : null;
    const promptsChanged = Object.keys(prompts).length > 0;
    if (!change && !promptsChanged) { saveSettings(current); return; }
    setSaving(true);
    setSaveError('');
    let promptsSaved = false;
    try {
      if (promptsChanged) {
        const response = await fetch('/api/advisor/prompts', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(prompts) });
        if (!response.ok) throw new Error((await response.json().catch(() => null) as { error?: string } | null)?.error || 'Your prompts could not be saved. Check your connection and try again.');
        // Saved even if the keys below fail, so later edits are compared with these.
        useModelSettingsStore.setState({ prompts: current.prompts });
        setAccountPrompts(current.prompts);
        promptsSaved = true;
      }
      if (!change) { saveSettings(current); return; }
      const response = await fetch('/api/advisor/saved-keys', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(change) });
      const body = await response.json().catch(() => null) as SavedKeys & { error?: string } | null;
      if (!response.ok || !body?.saved) throw new Error(body?.error);
      saveSettings(draftWithSavedKeys(current, body));
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : 'Your keys could not be saved. Check your connection and try again.';
      setSaveError(promptsSaved ? `Your prompts were saved and are in use. ${message.replace(' Nothing was changed.', '')}` : message);
      setSaving(false);
    }
  };

  const actions = <>
    <button type="button" onClick={closeSettings} className={`${button} border-[var(--color-border)] bg-[var(--color-card)]`}>Cancel</button>
    <button type="button" disabled={saving} onClick={() => void save()} className={`${button} border-transparent bg-[var(--color-primary)] text-[var(--color-primary-foreground)] disabled:opacity-60`}>{saving ? 'Saving…' : 'Save settings'}</button>
  </>;

  return <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 md:px-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-mono)] text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">AI &amp; Integrations</p>
          <h1 className="mt-1 font-[family-name:var(--font-heading)] text-[23px] font-semibold tracking-tight">Settings</h1>
          <p className={lead}>Configure model providers, integrations, observability, and the prompts behind your advisor.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="sm:hidden"><ThemeToggle /></span>
          {actions}
        </div>
      </div>

      <KeyStorageSection draft={settings} storedCount={storedCount} needsConsent={needsConsent} consent={consent} onStorage={(keyStorage) => { draft.setState({ keyStorage }); setSaveError(''); }} onConsent={(value) => { setConsent(value); setSaveError(''); }} />
      {saveError && <p role="alert" className="rounded-lg border border-[var(--color-destructive)] px-4 py-3 text-sm font-medium text-[var(--color-destructive)]">{saveError}</p>}

      <div className="grid items-start gap-6 md:grid-cols-12">
        <nav aria-label="Settings sections" className="flex flex-col gap-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 md:sticky md:top-6 md:col-span-3">
          {rail.map(({ id, label, status }, index) => <button key={id} type="button" aria-current={section === id ? 'true' : undefined} onClick={() => { setSection(id); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${section === id ? 'bg-[var(--color-primary-bg)]' : 'hover:bg-[var(--color-background)]'}`}>
            <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--color-primary)]">0{index + 1}</span>
            <span className="min-w-0"><span className="block text-xs font-medium">{label}</span><span className="block truncate text-xs text-[var(--color-text-secondary)]">{status}</span></span>
          </button>)}
        </nav>

        <div className="flex min-w-0 flex-col gap-4 md:col-span-9">
          <section id="settings-model" aria-labelledby="heading-model" className={card}>
            <div className="flex items-start justify-between gap-3">
              <div><h2 id="heading-model" className={title}>Primary AI Model</h2><p className={lead}>Your default for chat, use cases and business cases. Save settings to keep the choice.</p></div>
              {settings.loaded && (settings.credential ? <Badge tone="info">Session key</Badge> : settings.savedKeys.model ? <Badge tone="info">Saved key</Badge> : settings.configured ? <Badge tone="info">{onSharedKey ? 'Shared free key' : 'Server active'}</Badge> : <Badge>Not configured</Badge>)}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={field}>Default AI provider<select value={settings.provider} onChange={(event) => settings.setProvider(event.target.value as PortfolioProvider)} className={control}>{Object.entries(providerLabels).map(([value, label]) => <option key={value} value={value}>{label}{settings.serverProviders[value as PortfolioProvider] ? ' · set up on server' : ''}</option>)}</select></label>
              <label className={field}>{settings.provider === 'azure-openai' ? 'Azure deployment' : 'Model ID'}{compatible
                ? <select value={selectedModel} disabled={onSharedKey} onChange={(event) => settings.setModelId(event.target.value)} className={`${control} font-[family-name:var(--font-mono)] disabled:opacity-70`}>{(onSharedKey ? [selectedModel] : listedModels).map((model) => <option key={model} value={model}>{model}</option>)}</select>
                : <input value={settings.modelId} onChange={(event) => settings.setModelId(event.target.value)} className={`${control} font-[family-name:var(--font-mono)]`} />}
                {onSharedKey && <span className={`mt-1 block ${hint}`}>Add your own API key to choose a model.</span>}
              </label>
              <div className={`${field} sm:col-span-2`}>
                <label htmlFor="model-api-key">{settings.provider === 'bedrock' ? 'Bedrock API key' : 'API key'} <span className={hint}>(optional if set on server)</span></label>
                <div className="relative">
                  <input id="model-api-key" type={showKey ? 'text' : 'password'} autoComplete="off" spellCheck={false} value={settings.credential} onChange={(event) => settings.setCredential(event.target.value)} placeholder={settings.savedKeys.model ? savedPlaceholder : onSharedKey ? 'Using the shared free key. Paste your own (recommended)' : settings.configured ? 'Using server credentials. Paste a key to override' : 'Paste your API key'} className={`${control} pr-16`} />
                  <button type="button" onClick={() => setShowKey(!showKey)} aria-label={showKey ? 'Hide API key' : 'Show API key'} className={`absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] ${hint}`}>{showKey ? 'Hide' : 'Show'}</button>
                </div>
              </div>
              {settings.savedKeys.model && <div className="sm:col-span-2">{clearSaved('model', `${providerLabels[settings.provider]} key`)}</div>}
              {settings.provider === 'bedrock' && <label className={field}>AWS region<input value={settings.region} onChange={(event) => settings.setRegion(event.target.value)} placeholder="us-east-1" className={control} /></label>}
              {settings.provider === 'azure-openai' && <label className={`${field} sm:col-span-2`}>Azure endpoint <span className={hint}>(optional if set on server)</span><input value={settings.endpoint} onChange={(event) => settings.setEndpoint(event.target.value)} placeholder="https://your-resource.openai.azure.com" className={control} /></label>}
              {onSharedKey && compatible && <p role="note" className="rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs leading-5 sm:col-span-2"><SharedKeyMessage provider={compatible} /></p>}
            </div>
            <div className="mt-6 border-t border-[var(--color-border-light)] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className={title}>Decision Engine</h3><span className="text-xs text-[var(--color-text-secondary)]">Used for structured judgment calls</span></div>
              <div className="mt-3 grid items-start gap-4 sm:grid-cols-2">
                <label className={field}><span className={hint}>Decision provider</span><select value={settings.decisionModel} onChange={(event) => settings.setIntegration('decisionModel', event.target.value)} className={control}><option value="">Server default ({DECISION_PROVIDERS[settings.decisionDefault].label})</option>{Object.entries(DECISION_PROVIDERS).map(([value, { label }]) => <option key={value} value={value}>{label}{settings.decisionServerKeys.includes(value as DecisionModelId) ? ' · configured on server' : ''}</option>)}</select></label>
                {settings.decisionModel && <label className={field}><span className={hint}>API key {settings.decisionServerKeys.includes(settings.decisionModel) ? '(optional)' : ''}</span><input type="password" autoComplete="off" value={settings.decisionApiKey} onChange={(event) => settings.setIntegration('decisionApiKey', event.target.value)} placeholder={settings.savedKeys.decision ? savedPlaceholder : settings.decisionServerKeys.includes(settings.decisionModel) ? 'Using server credentials. Paste a key to override' : 'Paste your API key'} className={control} /></label>}
                {settings.decisionModel && settings.savedKeys.decision && <div>{clearSaved('decision', `${DECISION_PROVIDERS[settings.decisionModel].label} key`)}</div>}
                {decisionModels.length > 0 && <label className={field}><span className={hint}>Decision model</span><select value={ownDecisionKey && settings.decisionModelName ? settings.decisionModelName : decisionModels[0]} disabled={!ownDecisionKey} onChange={(event) => settings.setIntegration('decisionModelName', event.target.value)} className={`${control} font-[family-name:var(--font-mono)] disabled:opacity-70`}>{(ownDecisionKey ? decisionModels : decisionModels.slice(0, 1)).map((model) => <option key={model} value={model}>{model}</option>)}</select>{!ownDecisionKey && <span className={`mt-1 block ${hint}`}>Add your own API key to choose a model.</span>}</label>}
                {settings.decisionModel === 'microsoft-decision-1' && <><label className={field}>Foundry endpoint<input value={settings.decisionEndpoint} onChange={(event) => settings.setIntegration('decisionEndpoint', event.target.value)} className={control} /></label><label className={field}>Decision deployment<input value={settings.decisionDeployment} onChange={(event) => settings.setIntegration('decisionDeployment', event.target.value)} className={control} /></label></>}
                {settings.decisionModel === 'cloudflare' && <label className={field}>Cloudflare account ID <span className={hint}>(optional if set on server)</span><input value={settings.decisionEndpoint} onChange={(event) => settings.setIntegration('decisionEndpoint', event.target.value)} className={control} /></label>}
                {sharedDecision && <p role="note" className="rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs leading-5 sm:col-span-2"><strong>Experimental free access.</strong> Decisions use a shared OpenRouter key, offered free courtesy of the model providers. Free endpoints have daily request caps and are not meant for heavy production use; when a cap is reached, guidance falls back or fails until it resets. Add your own decision model key for reliable use.</p>}
              </div>
            </div>
          </section>

          <section id="settings-integrations" aria-labelledby="heading-integrations" className={card}>
            <h2 id="heading-integrations" className={title}>Optional Integrations</h2>
            <p className={lead}>Use server configuration or provide your own credential.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {integrations.map((item) => <div key={item.key} className={`${inset} ${integrations.length % 2 || item.key === 'neonDatabaseUrl' || item.key === 'mem0ApiKey' ? 'sm:col-span-2' : ''}`}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-medium">{item.label}</h3>{badge(item)}</div>
                {item.key !== 'mem0ApiKey' ? credential(item, 'Credential source') : <div className="grid items-start gap-4 sm:grid-cols-2">
                  {credential(item, 'Credential source')}
                  <label className={field}><span className={hint}>Mem0 project ID</span><input value={settings.mem0ProjectId} onChange={(event) => settings.setIntegration('mem0ProjectId', event.target.value)} placeholder="proj_…" className={`${control} font-[family-name:var(--font-mono)]`} /><span className="mt-1 block font-normal leading-5 text-[var(--color-text-secondary)]">The API key must belong to this project. Its ID alone cannot switch projects.</span></label>
                  {mem0Status && mem0Status !== 'ready' && <p role="status" className={`rounded-lg px-3 py-2 text-xs sm:col-span-2 ${mem0Status === 'project-mismatch' ? 'bg-[var(--color-warning-bg)]' : 'text-[var(--color-text-secondary)]'}`}>{mem0Status === 'project-mismatch' ? 'Mem0 key belongs to another project. Select “Provide API key” under Mem0 memory and enter a key for this project.' : mem0Status === 'disabled' ? 'Mem0 is not configured.' : 'Mem0 project check is unavailable.'}</p>}
                </div>}
              </div>)}
            </div>
          </section>

          <section id="settings-search" aria-labelledby="heading-search" className={card}>
            <h2 id="heading-search" className={title}>Web Search</h2>
            <p className={lead}>VC Advisor searches the web with this provider for comparisons and current facts. Organization research always uses Tavily.</p>
            <label className={`${field} mt-4`}>Default search provider<select value={settings.webSearchProvider} onChange={(event) => settings.setIntegration('webSearchProvider', event.target.value)} className={control}><option value="">Automatic (now {WEB_SEARCH_PROVIDERS[automatic.status].label})</option>{searchCredentials.map((item) => <option key={item.status} value={item.status}>{WEB_SEARCH_PROVIDERS[item.status].label}</option>)}</select></label>
            <div className={`${inset} mt-4`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-medium">{searching.label}</h3>{badge(searching)}</div>
              {credential(searching, 'Credential source')}
            </div>
            {searching.status !== 'tavily' && <div className={`${inset} mt-4`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-medium">Tavily, for organization research</h3>{badge(searchCredentials[0])}</div>
              {credential(searchCredentials[0], 'Credential source')}
            </div>}
          </section>

          <div className={`grid gap-4 ${sideBySide ? 'sm:grid-cols-2' : ''}`}>
            <section id="settings-observability" aria-labelledby="heading-observability" className={card}>
              <div className="flex items-center justify-between gap-2"><h2 id="heading-observability" className={title}>AI Observability</h2><Badge tone={tracing ? 'info' : 'neutral'}>{traceLabels[settings.observabilityProvider]}</Badge></div>
              <p className={lead}>Trace advisor agents, tools, model calls, and decision judgments.</p>
              <label className={`${field} mt-4`}>Trace provider<select value={settings.observabilityProvider} onChange={(event) => settings.setIntegration('observabilityProvider', event.target.value)} className={control}><option value="none">Disabled</option><option value="langfuse">Langfuse Cloud (US){settings.serverObservability.langfuse ? ' · configured on server' : ''}</option><option value="braintrust">Braintrust Cloud{settings.serverObservability.braintrust ? ' · configured on server' : ''}</option></select></label>
              {settings.observabilityProvider === 'langfuse' && <div className="mt-3 grid gap-3 sm:grid-cols-2"><label className={field}>Public key <span className={hint}>(optional if set on server)</span><input type="password" autoComplete="off" value={settings.langfusePublicKey} onChange={(event) => settings.setIntegration('langfusePublicKey', event.target.value)} placeholder={placeholderFor('tracing', 'langfusePublicKey')} className={control} /></label><label className={field}>Secret key <span className={hint}>(optional if set on server)</span><input type="password" autoComplete="off" value={settings.langfuseSecretKey} onChange={(event) => settings.setIntegration('langfuseSecretKey', event.target.value)} placeholder={placeholderFor('tracing', 'langfuseSecretKey')} className={control} /></label><p className={`text-xs sm:col-span-2 ${hint}`}>Endpoint: us.cloud.langfuse.com. The key pair selects the Langfuse project.</p></div>}
              {settings.observabilityProvider === 'braintrust' && <div className="mt-3 grid gap-3 sm:grid-cols-2"><label className={field}>API key <span className={hint}>(optional if set on server)</span><input type="password" autoComplete="off" value={settings.braintrustApiKey} onChange={(event) => settings.setIntegration('braintrustApiKey', event.target.value)} placeholder={placeholderFor('tracing', 'braintrustApiKey')} className={control} /></label><label className={field}>Project ID<input value={settings.braintrustProjectId} onChange={(event) => settings.setIntegration('braintrustProjectId', event.target.value)} placeholder="Braintrust project ID" className={control} /></label></div>}
              {tracing && <label className="mt-3 flex items-center gap-2 text-xs"><input type="checkbox" checked={settings.observabilityCaptureContent} onChange={(event) => settings.setObservabilityCaptureContent(event.target.checked)} />Capture prompt and response content in cloud traces</label>}
            </section>

            <section id="settings-graph" aria-labelledby="heading-graph" className={card}>
              <div className="flex items-center justify-between gap-2"><h2 id="heading-graph" className={title}>Context Graph</h2><Badge tone={graphing ? 'info' : 'neutral'}>{graphLabels[settings.graphProvider]}</Badge></div>
              <p className={lead}>Allow Advisor Assistant to read your architecture and practice knowledge graph.</p>
              <label className={`${field} mt-4`}>Graph provider<select value={settings.graphProvider} onChange={(event) => settings.setIntegration('graphProvider', event.target.value)} className={control}><option value="none">Disabled</option><option value="graphify">Graphify Cloud {settings.serverIntegrations.graphify ? '· configured on server' : ''}</option><option value="falkordb">FalkorDB {settings.serverIntegrations.falkordb ? '· configured on server' : ''}</option><option value="neo4j">Neo4j AuraDB {settings.serverIntegrations.neo4j ? '· configured on server' : ''}</option></select></label>
              {graphing && <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={field}>MCP endpoint <span className={hint}>{settings.graphProvider === 'graphify' ? '(Graphify hosted endpoint by default)' : '(optional; uses MCP when set)'}</span><input value={settings.graphMcpUrl} onChange={(event) => settings.setIntegration('graphMcpUrl', event.target.value)} placeholder={settings.graphProvider === 'graphify' ? 'https://api.graphify.com/v1/mcp' : 'https://your-graph-mcp.example/mcp'} className={control} /></label>
                <label className={field}>MCP tool name <span className={hint}>{settings.graphProvider === 'graphify' ? '(query_graph by default)' : '(required for MCP)'}</span><input value={settings.graphMcpTool} onChange={(event) => settings.setIntegration('graphMcpTool', event.target.value)} placeholder={settings.graphProvider === 'graphify' ? 'query_graph' : 'read_neo4j_cypher'} className={control} /></label>
                <label className={`${field} sm:col-span-2`}>MCP access token <span className={hint}>(optional if configured on server)</span><input type="password" autoComplete="off" value={settings.graphMcpToken} onChange={(event) => settings.setIntegration('graphMcpToken', event.target.value)} placeholder={placeholderFor('graph', 'graphMcpToken', 'Read-scoped Graphify key or MCP bearer token')} className={control} /></label>
              </div>}
              {settings.graphProvider === 'graphify' && <p className={`mt-2 text-xs leading-5 ${hint}`}>Graphify Cloud uses its hosted MCP graph. Provide a read-scoped access token here or configure ECG_MCP_TOKEN on the server.</p>}
              {settings.graphProvider === 'graphify' && <div className="mt-3"><label className={field}>Graphify repository<select value={settings.graphifyRepository} onChange={(event) => settings.setIntegration('graphifyRepository', event.target.value)} className={control}><option value="">Choose a repository</option>{settings.graphifyRepository && !graphifyRepositories.some((repository) => repository.repositoryId === settings.graphifyRepository) && <option value={settings.graphifyRepository}>{settings.graphifyRepository}</option>}{graphifyRepositories.map((repository) => <option key={repository.repositoryId} value={repository.repositoryId}>{repository.fullName}</option>)}</select></label>{graphifyError && <p role="status" className="mt-2 text-xs text-[var(--color-warning)]">{graphifyError}</p>}<p className={`mt-1 text-xs ${hint}`}>Choose the indexed repository that contains your agentic AI knowledge graph.</p></div>}
              {settings.graphProvider === 'neo4j' && <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={field}>Neo4j URI<input value={settings.neo4jUri} onChange={(event) => settings.setIntegration('neo4jUri', event.target.value)} placeholder="neo4j+s://…databases.neo4j.io" className={control} /></label>
                <label className={field}>Database<input value={settings.neo4jDatabase} onChange={(event) => settings.setIntegration('neo4jDatabase', event.target.value)} placeholder="neo4j" className={control} /></label>
                <label className={field}>Username<input value={settings.neo4jUsername} onChange={(event) => settings.setIntegration('neo4jUsername', event.target.value)} placeholder="neo4j" className={control} /></label>
                <label className={field}>Password<input type="password" autoComplete="off" value={settings.neo4jPassword} onChange={(event) => settings.setIntegration('neo4jPassword', event.target.value)} placeholder={placeholderFor('graph', 'neo4jPassword')} className={control} /></label>
              </div>}
              {settings.graphProvider === 'falkordb' && <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={field}>FalkorDB URL<input type="password" autoComplete="off" value={settings.falkorUrl} onChange={(event) => settings.setIntegration('falkorUrl', event.target.value)} placeholder={placeholderFor('graph', 'falkorUrl', 'falkors://user:password@host:port')} className={control} /></label>
                <label className={field}>Graph name<input value={settings.falkorGraph} onChange={(event) => settings.setIntegration('falkorGraph', event.target.value)} placeholder="enterprise-context" className={control} /></label>
              </div>}
            </section>
          </div>

          <PromptSettingsSection prompts={settings.prompts} initial={settings.pinnedPrompt?.id} demo={demo} storage={settings.promptStorage} onLeave={leaveSettings} onChange={(id, template) => { settings.setPrompt(id, template); setSaveError(''); }} />

          <div className="flex flex-wrap items-center justify-between gap-3">{saveError ? <p className="text-xs font-medium text-[var(--color-destructive)]">{saveError}</p> : <p className="text-xs text-[var(--color-text-secondary)]">{settings.keyStorage === 'account' ? 'Keys are saved encrypted to your account' : 'Keys stay in this browser session · Cleared on reload'}</p>}<div className="flex gap-3">{actions}</div></div>
        </div>
      </div>
    </div>;
}
