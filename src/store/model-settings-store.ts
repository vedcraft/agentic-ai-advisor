// SPDX-License-Identifier: Apache-2.0
// Provider settings from the Settings panel. Typed secrets stay in memory only.
import { accountStorageKey } from '@/lib/account-storage';
import { create, createStore, type StateCreator } from 'zustand';
import { DEFAULT_MODEL_IDS, isSharedKeyProvider, type PortfolioProvider, type PublicProviderConfig } from '@/services/provider-config';
import type { DecisionModelId } from '@/services/decision-providers';
import { CONNECTION_IDS, destinationFields, enteredSecrets, rowConnection, rowKey, secretFields, settingFields, type ConnectionField, type ConnectionId, type ConnectionValues, type SavedKeys, type SecretField } from '@/services/connections';
import { PROMPT_SLOTS, type PromptId, type PromptOverrides } from '@/services/prompts';
import type { GraphProvider } from '@/services/enterprise-context-graph';

export type ModelSettings = {
  provider: PortfolioProvider;
  modelId: string;
  credential: string;
  endpoint: string;
  region: string;
  tavilyApiKey: string;
  exaApiKey: string;
  parallelApiKey: string;
  firecrawlApiKey: string;
  /** Which web search the assistant uses; empty means whichever has a key. */
  webSearchProvider: string;
  /** The assistant's search toggles. */
  searchWeb: boolean;
  searchWiki: boolean;
  setSearchToggle: (key: 'searchWeb' | 'searchWiki', value: boolean) => void;
  typesafeApiKey: string;
  mem0ApiKey: string;
  mem0ProjectId: string;
  neonDatabaseUrl: string;
  decisionApiKey: string;
  decisionModel: '' | DecisionModelId;
  decisionModelName: string;
  decisionEndpoint: string;
  decisionDeployment: string;
  graphProvider: GraphProvider;
  neo4jUri: string;
  neo4jUsername: string;
  neo4jPassword: string;
  neo4jDatabase: string;
  falkorUrl: string;
  falkorGraph: string;
  graphMcpUrl: string;
  graphMcpToken: string;
  graphMcpTool: string;
  graphifyRepository: string;
  observabilityProvider: 'none' | 'langfuse' | 'braintrust';
  langfusePublicKey: string;
  langfuseSecretKey: string;
  braintrustApiKey: string;
  braintrustProjectId: string;
  observabilityCaptureContent: boolean;
  serverObservability: NonNullable<PublicProviderConfig['observability']>;
  serverIntegrations: NonNullable<PublicProviderConfig['integrations']>;
  configured: boolean;
  loaded: boolean;
  customized: boolean;
  open: boolean;
  serverProviders: NonNullable<PublicProviderConfig['serverProviders']>;
  decisionServerKeys: DecisionModelId[];
  decisionDefault: DecisionModelId;
  /** Whether this deployment can save keys to the account, and where the user wants new keys kept. */
  savingAvailable: boolean;
  keyStorage: 'session' | 'account';
  /** Keys saved to the account, by connection. Only their names are here; the values stay on the server. */
  savedKeys: Partial<Record<ConnectionId, SecretField[]>>;
  unreadableKeys: string[];
  /** Every saved key, by name such as "model:openai"; `savedKeys` is the part that matches the chosen providers. */
  savedRows: Record<string, { settings: ConnectionValues; secrets: SecretField[] }>;
  /** False until the server has told us what is saved. */
  savedKeysKnown: boolean;
  forgetSavedKey: (id: ConnectionId, row?: string) => void;
  applyConfig: (config: PublicProviderConfig) => void;
  setProvider: (provider: PortfolioProvider) => void;
  setModelId: (modelId: string) => void;
  setCredential: (credential: string) => void;
  setEndpoint: (endpoint: string) => void;
  setRegion: (region: string) => void;
  setIntegration: (key: 'tavilyApiKey' | 'exaApiKey' | 'parallelApiKey' | 'firecrawlApiKey' | 'webSearchProvider' | 'typesafeApiKey' | 'mem0ApiKey' | 'mem0ProjectId' | 'neonDatabaseUrl' | 'decisionApiKey' | 'decisionModel' | 'decisionModelName' | 'decisionEndpoint' | 'decisionDeployment' | 'graphProvider' | 'neo4jUri' | 'neo4jUsername' | 'neo4jPassword' | 'neo4jDatabase' | 'falkorUrl' | 'falkorGraph' | 'graphMcpUrl' | 'graphMcpToken' | 'graphMcpTool' | 'graphifyRepository' | 'observabilityProvider' | 'langfusePublicKey' | 'langfuseSecretKey' | 'braintrustApiKey' | 'braintrustProjectId', value: string) => void;
  setObservabilityCaptureContent: (value: boolean) => void;
  /** The app prompts this user changed, as saved in the database. */
  prompts: PromptOverrides;
  /** Whether edits can be saved: 'unread' means the saved ones could not be loaded. */
  promptStorage: 'ready' | 'off' | 'unread';
  setPrompt: (id: PromptId, template: string) => void;
  /** A registry prompt to show in Settings as an unsaved edit. */
  pinnedPrompt: { id: PromptId; template: string } | null;
  pinPrompt: (id: PromptId, template: string) => void;
  /** Whether the open Settings form has edits that closing it would lose. */
  unsaved: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  saveSettings: (draft: ModelSettings) => void;
};

const initializer: StateCreator<ModelSettings> = (set) => ({
  provider: 'openai', modelId: 'gpt-4.1-mini', credential: '', endpoint: '', region: '', tavilyApiKey: '', exaApiKey: '', parallelApiKey: '', firecrawlApiKey: '', webSearchProvider: '', searchWeb: true, searchWiki: true, typesafeApiKey: '', mem0ApiKey: '', mem0ProjectId: '', neonDatabaseUrl: '', decisionApiKey: '', decisionModel: '', decisionModelName: '', decisionEndpoint: '', decisionDeployment: '', graphProvider: 'none', neo4jUri: '', neo4jUsername: '', neo4jPassword: '', neo4jDatabase: '', falkorUrl: '', falkorGraph: '', graphMcpUrl: '', graphMcpToken: '', graphMcpTool: '', graphifyRepository: '', observabilityProvider: 'none', langfusePublicKey: '', langfuseSecretKey: '', braintrustApiKey: '', braintrustProjectId: '', observabilityCaptureContent: false, serverObservability: { provider: 'none', langfuse: false, braintrust: false, captureContent: false }, serverIntegrations: { tavily: false, exa: false, parallel: false, firecrawl: false, typesafe: false, mem0: false, neon: false, decision: false, neo4j: false, falkordb: false, graphify: false },
  configured: false, loaded: false, customized: false, open: false, serverProviders: {}, decisionServerKeys: [], decisionDefault: 'jev',
  savingAvailable: false, keyStorage: 'session', savedKeys: {}, unreadableKeys: [], savedRows: {}, savedKeysKnown: false, prompts: {}, promptStorage: 'unread', pinnedPrompt: null, unsaved: false,
  setSearchToggle: (key, value) => { savePreferences({ [key]: value }); set({ [key]: value }); },
  forgetSavedKey: (id, row) => set((state) => {
    const selected = rowKey(id, state);
    const savedRows = { ...state.savedRows };
    delete savedRows[row ?? selected];
    return { savedRows, ...((row ?? selected) === selected ? { savedKeys: without(state.savedKeys, id) } : {}) };
  }),
  applyConfig: (config) => { set((state) => state.customized ? { loaded: true, serverProviders: config.serverProviders || {}, decisionServerKeys: config.decisionServerKeys || [], decisionDefault: config.decisionDefault || 'jev', configured: Boolean(config.serverProviders?.[state.provider]), serverIntegrations: config.integrations || state.serverIntegrations, serverObservability: config.observability || state.serverObservability, mem0ProjectId: state.mem0ProjectId || config.mem0ProjectId || '', graphProvider: state.graphProvider !== 'none' ? state.graphProvider : config.graphProvider || 'none', graphifyRepository: state.graphifyRepository || config.graphifyRepository || '', observabilityProvider: state.observabilityProvider !== 'none' ? state.observabilityProvider : config.observability?.provider || 'none' } : {
    provider: config.provider, modelId: config.modelId, endpoint: config.endpoint || '', region: config.region || '',
    serverProviders: config.serverProviders || {}, decisionServerKeys: config.decisionServerKeys || [], decisionDefault: config.decisionDefault || 'jev', configured: config.configured, loaded: true, serverIntegrations: config.integrations || state.serverIntegrations, serverObservability: config.observability || state.serverObservability, mem0ProjectId: config.mem0ProjectId || '', graphProvider: config.graphProvider || 'none', graphifyRepository: config.graphifyRepository || '', observabilityProvider: config.observability?.provider || 'none', observabilityCaptureContent: config.observability?.captureContent || false,
  }); set((state) => restorePreferences(state, config)); set((state) => applySavedKeys(state, config.savedKeys, picked(state)));
    set({ prompts: config.prompts?.edited ?? {}, promptStorage: !config.prompts?.edited ? 'unread' : config.prompts.available ? 'ready' : 'off' }); },
  // Switching back to the server's provider restores its model and connection, not just the flag.
  setProvider: (provider) => {
    set(({ serverProviders, savedKeys }) => {
      const server = serverProviders[provider];
      return { provider, savedKeys: without(savedKeys, 'model'), credential: '', customized: true, modelId: server?.modelId ?? DEFAULT_MODEL_IDS[provider], endpoint: server?.endpoint || '', region: server?.region || '', configured: Boolean(server) };
    });
    // A key saved for this provider comes back with the settings it was saved with.
    set((state) => savedFor(state, 'model'));
  },
  setModelId: (modelId) => set({ modelId, customized: true }),
  // The server's model may not exist for the user's own key, and the other way round.
  setCredential: (credential) => set(({ provider, modelId, serverProviders }) => {
    const { modelId: serverModel, ownKeyModelId } = serverProviders[provider] ?? {};
    const [from, to] = credential ? [serverModel, ownKeyModelId] : [ownKeyModelId, serverModel];
    return { credential, customized: true, ...(ownKeyModelId && to && modelId === from ? { modelId: to } : {}) };
  }),
  setEndpoint: (endpoint) => set((state) => ({ endpoint, savedKeys: without(state.savedKeys, 'model'), customized: true })),
  setRegion: (region) => set((state) => ({ region, savedKeys: without(state.savedKeys, 'model'), customized: true })),
  setIntegration: (key, value) => { set(key === 'decisionModel'
    // A key, endpoint or model typed for one vendor must never reach another.
    ? { decisionModel: value as ModelSettings['decisionModel'], decisionApiKey: '', decisionModelName: '', decisionEndpoint: '', decisionDeployment: '' }
    : key === 'graphProvider' ? { graphProvider: value as GraphProvider, graphMcpUrl: '', graphMcpToken: '', graphMcpTool: '' } : key === 'observabilityProvider' ? { observabilityProvider: value as ModelSettings['observabilityProvider'], customized: true } : { [key]: value });
    if (key === 'decisionModel') { set((state) => savedFor({ ...state, savedKeys: without(state.savedKeys, 'decision') }, 'decision')); return; }
    // A saved key belongs to one destination. Pointing the connection elsewhere needs the key again.
    const connection = CONNECTION_IDS.find((id) => (destinationFields(id) as readonly string[]).includes(key));
    if (connection) set((state) => ({ savedKeys: without(state.savedKeys, connection) }));
  },
  setObservabilityCaptureContent: (value) => set({ observabilityCaptureContent: value }),
  setPrompt: (id, template) => set((state) => {
    const prompts = { ...state.prompts, [id]: template };
    if (template === PROMPT_SLOTS[id].template) delete prompts[id];
    return { prompts };
  }),
  pinPrompt: (id, template) => set({ open: true, pinnedPrompt: { id, template } }),
  openSettings: () => set({ open: true }),
  closeSettings: () => set({ open: false, pinnedPrompt: null }),
  saveSettings: (draft) => {
    // Saving makes the choices the default on the next visit. A model or decision provider the user did not change is not pinned.
    set((state) => {
      const changedModel = (['provider', 'modelId', 'endpoint', 'region'] as const).some((field) => draft[field] !== state[field]);
      savePreferences({
        webSearchProvider: draft.webSearchProvider,
        ...(changedModel ? { model: { provider: draft.provider, modelId: draft.modelId, endpoint: draft.endpoint, region: draft.region } } : {}),
        ...(draft.decisionModel !== state.decisionModel ? { decisionModel: draft.decisionModel } : {}),
      });
      // A form opened before the saved prompts were read must not replace ones that loaded since.
      const prompts = draft.promptStorage === 'ready' ? {} : { prompts: state.prompts, promptStorage: state.promptStorage };
      return { ...values(draft), ...prompts, open: false, pinnedPrompt: null };
    });
  },
});

type Preferences = { decisionModel?: ModelSettings['decisionModel']; webSearchProvider?: string; searchWeb?: boolean; searchWiki?: boolean; model?: Pick<ModelSettings, 'provider' | 'modelId' | 'endpoint' | 'region'> };
const PREFERENCES_KEY = 'agentic-ai-advisor:preferences';

/** The user's defaults, kept per account in this browser. No keys. */
function readPreferences(): Preferences {
  try { return JSON.parse(localStorage.getItem(accountStorageKey(PREFERENCES_KEY)) || '{}') as Preferences; } catch { return {}; }
}
function savePreferences(next: Preferences) {
  try { localStorage.setItem(accountStorageKey(PREFERENCES_KEY), JSON.stringify({ ...readPreferences(), ...next })); } catch { /* The choice still holds until the page closes. */ }
}
function restorePreferences(state: ModelSettings, config: PublicProviderConfig): Partial<ModelSettings> {
  const { model, ...saved } = readPreferences();
  // A model picked or a key typed on this page is newer than what was stored.
  if (!model || state.customized || !(model.provider in DEFAULT_MODEL_IDS)) return saved;
  // A provider whose key was only held for a session must not replace a server default that works.
  const usable = !config.configured || Boolean(state.serverProviders[model.provider]) || config.savedKeys?.keys?.saved.some((item) => item.row === rowKey('model', model));
  return usable ? { ...saved, ...model, customized: true, configured: Boolean(state.serverProviders[model.provider]) } : saved;
}

/** Select the saved key, and its settings, for the provider now chosen. */
function savedFor(state: ModelSettings, id: ConnectionId): Partial<ModelSettings> {
  const row = state.savedRows[rowKey(id, state)];
  return row ? { ...row.settings, savedKeys: { ...state.savedKeys, [id]: row.secrets } } as Partial<ModelSettings> : { savedKeys: state.savedKeys };
}

function without<T>(record: Partial<Record<ConnectionId, T>>, id: ConnectionId) {
  const rest = { ...record };
  delete rest[id];
  return rest;
}

/**
 * Adopt what the account has saved, except for a connection whose key was already typed in this session.
 * Where a connection has a key for several providers, `chosen` says which provider the user picked;
 * with no pick, the latest saved one is used.
 */
function applySavedKeys(state: ModelSettings, config: PublicProviderConfig['savedKeys'], chosen: ConnectionId[]): Partial<ModelSettings> {
  if (!config?.keys) return { savingAvailable: Boolean(config?.available), savedKeysKnown: false };
  const next: Record<string, unknown> = {};
  const savedKeys: ModelSettings['savedKeys'] = {};
  const savedRows = Object.fromEntries(config.keys.saved.map(({ row, settings, secrets }) => [row, { settings, secrets }]));
  for (const { id, row, settings, secrets } of config.keys.saved) {
    if (enteredSecrets(id, state).length) continue;
    if (chosen.includes(id) && row !== rowKey(id, state)) continue;
    savedKeys[id] = secrets;
    Object.assign(next, settings);
    if ('observabilityCaptureContent' in settings) next.observabilityCaptureContent = settings.observabilityCaptureContent === 'true';
    if (id === 'model') next.configured = Boolean(state.serverProviders[settings.provider as PortfolioProvider]);
  }
  const any = config.keys.saved.length + config.keys.unreadable.length > 0;
  return { ...next, savedKeys, savedRows, unreadableKeys: config.keys.unreadable, savedKeysKnown: true, savingAvailable: config.available, keyStorage: any ? 'account' : state.keyStorage };
}

/** The connections whose provider the user has picked, here or on an earlier visit. */
const picked = (state: ModelSettings): ConnectionId[] => [
  ...(state.customized ? ['model' as const] : []),
  ...(state.decisionModel || readPreferences().decisionModel !== undefined ? ['decision' as const] : []),
];

/** The change to send to the server when the Settings form is saved, or null if there is none. */
export function savedKeysChange(draft: ModelSettings): { save: Partial<Record<ConnectionId, ConnectionValues>>; remove: string[] } | null {
  const current = useModelSettingsStore.getState();
  const stored = [...Object.keys(current.savedRows), ...current.unreadableKeys];
  const save: Partial<Record<ConnectionId, ConnectionValues>> = {};
  if (draft.keyStorage === 'account') {
    for (const id of CONNECTION_IDS) {
      const secrets = enteredSecrets(id, draft);
      if (!secrets.length && !draft.savedKeys[id]) continue;
      save[id] = Object.fromEntries([...settingFields(id), ...secrets].map((field: ConnectionField) => [field, String(draft[field])]));
    }
  }
  const saving = new Set(Object.entries(save).map(([id, values]) => rowKey(id as ConnectionId, values)));
  // Keys for providers not in use stay. The chosen one goes if its key was dropped, such as by pointing it elsewhere.
  const dropped = (row: string) => {
    const id = rowConnection(row) as ConnectionId;
    return row === rowKey(id, draft) && !draft.savedKeys[id];
  };
  const remove = stored.filter((row) => !saving.has(row) && (draft.keyStorage !== 'account' || !draft.savedRows[row] || dropped(row)));
  return Object.keys(save).length || remove.length ? { save, remove } : null;
}

/** After the server has stored them, drop the typed keys from this page: requests name the saved ones instead. */
export function draftWithSavedKeys(draft: ModelSettings, keys: SavedKeys): ModelSettings {
  const typed = Object.fromEntries(keys.saved.flatMap(({ id }) => secretFields(id).map((field) => [field, ''])));
  const cleared = { ...draft, ...typed };
  // The list can include a connection saved from another tab, so its settings are adopted too.
  return { ...cleared, ...applySavedKeys(cleared, { available: true, keys }, ['model', 'decision']), keyStorage: draft.keyStorage };
}

const values = (state: ModelSettings) => Object.fromEntries(Object.entries(state).filter(([, value]) => typeof value !== 'function')) as Partial<ModelSettings>;

export const useModelSettingsStore = create<ModelSettings>(initializer);

/** Close Settings, asking first if edits would be lost. Given a link's click, staying also cancels the navigation. */
export function leaveSettings(event?: { preventDefault: () => void }) {
  const { open, unsaved, closeSettings } = useModelSettingsStore.getState();
  if (open && unsaved && !window.confirm('Leave Settings and discard your unsaved changes?')) event?.preventDefault();
  else closeSettings();
}

/** Whether a draft differs from the settings it was made from. Prompts are compared separately, with what the account has. */
export function unsavedSettings(opened: ModelSettings, draft: ModelSettings) {
  // Graphify's name is replaced by its id when the form loads, which is not an edit.
  const compared = (state: ModelSettings) => JSON.stringify({ ...values(state), prompts: 0, promptStorage: 0, pinnedPrompt: 0, unsaved: 0, open: 0, graphifyRepository: 0 });
  return compared(opened) !== compared(draft);
}

/** Whether the model runs on the user's own key, typed or saved, rather than the server's. */
export function hasOwnModelKey({ credential, savedKeys }: Pick<ModelSettings, 'credential' | 'savedKeys'>) {
  return Boolean(credential || savedKeys.model);
}

/** The provider whose shared server key requests are using, if any. */
export function sharedKeyInUse(settings: ModelSettings) {
  const { loaded, configured, provider } = settings;
  return loaded && configured && !hasOwnModelKey(settings) && isSharedKeyProvider(provider) ? provider : null;
}

/** A private copy for the Settings form: nothing reaches the app until saveSettings. */
export function createSettingsDraft() {
  const draft = createStore<ModelSettings>(initializer);
  const current = useModelSettingsStore.getState();
  draft.setState(values(current));
  if (current.pinnedPrompt) draft.getState().setPrompt(current.pinnedPrompt.id, current.pinnedPrompt.template);
  return draft;
}
