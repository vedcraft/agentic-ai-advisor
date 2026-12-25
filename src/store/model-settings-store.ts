import { create, createStore, type StateCreator } from 'zustand';
import { DEFAULT_MODEL_IDS, isSharedKeyProvider, type PortfolioProvider, type PublicProviderConfig } from '@/services/provider-config';
import type { DecisionModelId } from '@/services/decision-providers';
import { CONNECTION_IDS, destinationFields, enteredSecrets, secretFields, settingFields, type ConnectionField, type ConnectionId, type ConnectionValues, type SavedKeys, type SecretField } from '@/services/connections';
import type { GraphProvider } from '@/services/enterprise-context-graph';

export type ModelSettings = {
  provider: PortfolioProvider;
  modelId: string;
  credential: string;
  endpoint: string;
  region: string;
  tavilyApiKey: string;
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
  unreadableKeys: ConnectionId[];
  /** False until the server has told us what is saved. */
  savedKeysKnown: boolean;
  forgetSavedKey: (id: ConnectionId) => void;
  applyConfig: (config: PublicProviderConfig) => void;
  setProvider: (provider: PortfolioProvider) => void;
  setModelId: (modelId: string) => void;
  setCredential: (credential: string) => void;
  setEndpoint: (endpoint: string) => void;
  setRegion: (region: string) => void;
  setIntegration: (key: 'tavilyApiKey' | 'typesafeApiKey' | 'mem0ApiKey' | 'mem0ProjectId' | 'neonDatabaseUrl' | 'decisionApiKey' | 'decisionModel' | 'decisionModelName' | 'decisionEndpoint' | 'decisionDeployment' | 'graphProvider' | 'neo4jUri' | 'neo4jUsername' | 'neo4jPassword' | 'neo4jDatabase' | 'falkorUrl' | 'falkorGraph' | 'graphMcpUrl' | 'graphMcpToken' | 'graphMcpTool' | 'graphifyRepository' | 'observabilityProvider' | 'langfusePublicKey' | 'langfuseSecretKey' | 'braintrustApiKey' | 'braintrustProjectId', value: string) => void;
  setObservabilityCaptureContent: (value: boolean) => void;
  openSettings: () => void;
  closeSettings: () => void;
  saveSettings: (draft: ModelSettings) => void;
};

const initializer: StateCreator<ModelSettings> = (set) => ({
  provider: 'openai', modelId: 'gpt-4.1-mini', credential: '', endpoint: '', region: '', tavilyApiKey: '', typesafeApiKey: '', mem0ApiKey: '', mem0ProjectId: '', neonDatabaseUrl: '', decisionApiKey: '', decisionModel: '', decisionModelName: '', decisionEndpoint: '', decisionDeployment: '', graphProvider: 'none', neo4jUri: '', neo4jUsername: '', neo4jPassword: '', neo4jDatabase: '', falkorUrl: '', falkorGraph: '', graphMcpUrl: '', graphMcpToken: '', graphMcpTool: '', graphifyRepository: '', observabilityProvider: 'none', langfusePublicKey: '', langfuseSecretKey: '', braintrustApiKey: '', braintrustProjectId: '', observabilityCaptureContent: false, serverObservability: { provider: 'none', langfuse: false, braintrust: false, captureContent: false }, serverIntegrations: { tavily: false, typesafe: false, mem0: false, neon: false, decision: false, neo4j: false, falkordb: false, graphify: false },
  configured: false, loaded: false, customized: false, open: false, serverProviders: {}, decisionServerKeys: [], decisionDefault: 'jev',
  savingAvailable: false, keyStorage: 'session', savedKeys: {}, unreadableKeys: [], savedKeysKnown: false,
  forgetSavedKey: (id) => set((state) => ({ savedKeys: without(state.savedKeys, id) })),
  applyConfig: (config) => { set((state) => state.customized ? { loaded: true, serverProviders: config.serverProviders || {}, decisionServerKeys: config.decisionServerKeys || [], decisionDefault: config.decisionDefault || 'jev', configured: Boolean(config.serverProviders?.[state.provider]), serverIntegrations: config.integrations || state.serverIntegrations, serverObservability: config.observability || state.serverObservability, mem0ProjectId: state.mem0ProjectId || config.mem0ProjectId || '', graphProvider: state.graphProvider !== 'none' ? state.graphProvider : config.graphProvider || 'none', graphifyRepository: state.graphifyRepository || config.graphifyRepository || '', observabilityProvider: state.observabilityProvider !== 'none' ? state.observabilityProvider : config.observability?.provider || 'none' } : {
    provider: config.provider, modelId: config.modelId, endpoint: config.endpoint || '', region: config.region || '',
    serverProviders: config.serverProviders || {}, decisionServerKeys: config.decisionServerKeys || [], decisionDefault: config.decisionDefault || 'jev', configured: config.configured, loaded: true, serverIntegrations: config.integrations || state.serverIntegrations, serverObservability: config.observability || state.serverObservability, mem0ProjectId: config.mem0ProjectId || '', graphProvider: config.graphProvider || 'none', graphifyRepository: config.graphifyRepository || '', observabilityProvider: config.observability?.provider || 'none', observabilityCaptureContent: config.observability?.captureContent || false,
  }); set((state) => applySavedKeys(state, config.savedKeys)); },
  // Switching back to the server's provider restores its model and connection, not just the flag.
  setProvider: (provider) => set(({ serverProviders, savedKeys }) => {
    const server = serverProviders[provider];
    return { provider, savedKeys: without(savedKeys, 'model'), credential: '', customized: true, modelId: server?.modelId ?? DEFAULT_MODEL_IDS[provider], endpoint: server?.endpoint || '', region: server?.region || '', configured: Boolean(server) };
  }),
  setModelId: (modelId) => set({ modelId, customized: true }),
  setCredential: (credential) => set({ credential, customized: true }),
  setEndpoint: (endpoint) => set((state) => ({ endpoint, savedKeys: without(state.savedKeys, 'model'), customized: true })),
  setRegion: (region) => set((state) => ({ region, savedKeys: without(state.savedKeys, 'model'), customized: true })),
  setIntegration: (key, value) => { set(key === 'decisionModel'
    // A key, endpoint or model typed for one vendor must never reach another.
    ? { decisionModel: value as ModelSettings['decisionModel'], decisionApiKey: '', decisionModelName: '', decisionEndpoint: '', decisionDeployment: '' }
    : key === 'graphProvider' ? { graphProvider: value as GraphProvider, graphMcpUrl: '', graphMcpToken: '', graphMcpTool: '' } : key === 'observabilityProvider' ? { observabilityProvider: value as ModelSettings['observabilityProvider'], customized: true } : { [key]: value });
    // A saved key belongs to one destination. Pointing the connection elsewhere needs the key again.
    const connection = CONNECTION_IDS.find((id) => (destinationFields(id) as readonly string[]).includes(key));
    if (connection) set((state) => ({ savedKeys: without(state.savedKeys, connection) }));
  },
  setObservabilityCaptureContent: (value) => set({ observabilityCaptureContent: value }),
  openSettings: () => set({ open: true }),
  closeSettings: () => set({ open: false }),
  saveSettings: (draft) => set({ ...values(draft), open: false }),
});

function without<T>(record: Partial<Record<ConnectionId, T>>, id: ConnectionId) {
  const rest = { ...record };
  delete rest[id];
  return rest;
}

/** Adopt what the account has saved, except for a connection whose key was already typed in this session. */
function applySavedKeys(state: ModelSettings, config: PublicProviderConfig['savedKeys']): Partial<ModelSettings> {
  if (!config?.keys) return { savingAvailable: Boolean(config?.available), savedKeysKnown: false };
  const next: Record<string, unknown> = {};
  const savedKeys: ModelSettings['savedKeys'] = {};
  for (const { id, settings, secrets } of config.keys.saved) {
    if (enteredSecrets(id, state).length) continue;
    savedKeys[id] = secrets;
    Object.assign(next, settings);
    if ('observabilityCaptureContent' in settings) next.observabilityCaptureContent = settings.observabilityCaptureContent === 'true';
    if (id === 'model') next.configured = Boolean(state.serverProviders[settings.provider as PortfolioProvider]);
  }
  const any = config.keys.saved.length + config.keys.unreadable.length > 0;
  return { ...next, savedKeys, unreadableKeys: config.keys.unreadable, savedKeysKnown: true, savingAvailable: config.available, keyStorage: any ? 'account' : state.keyStorage };
}

/** The change to send to the server when the Settings form is saved, or null if there is none. */
export function savedKeysChange(draft: ModelSettings): { save: Partial<Record<ConnectionId, ConnectionValues>>; remove: ConnectionId[] } | null {
  const current = useModelSettingsStore.getState();
  const stored = [...Object.keys(current.savedKeys) as ConnectionId[], ...current.unreadableKeys];
  const save: Partial<Record<ConnectionId, ConnectionValues>> = {};
  if (draft.keyStorage === 'account') {
    for (const id of CONNECTION_IDS) {
      const secrets = enteredSecrets(id, draft);
      if (!secrets.length && !draft.savedKeys[id]) continue;
      save[id] = Object.fromEntries([...settingFields(id), ...secrets].map((field: ConnectionField) => [field, String(draft[field])]));
    }
  }
  const remove = stored.filter((id) => !save[id]);
  return Object.keys(save).length || remove.length ? { save, remove } : null;
}

/** After the server has stored them, drop the typed keys from this page: requests name the saved ones instead. */
export function draftWithSavedKeys(draft: ModelSettings, keys: SavedKeys): ModelSettings {
  const typed = Object.fromEntries(keys.saved.flatMap(({ id }) => secretFields(id).map((field) => [field, ''])));
  const cleared = { ...draft, ...typed };
  // The list can include a connection saved from another tab, so its settings are adopted too.
  return { ...cleared, ...applySavedKeys(cleared, { available: true, keys }), keyStorage: draft.keyStorage };
}

const values = (state: ModelSettings) => Object.fromEntries(Object.entries(state).filter(([, value]) => typeof value !== 'function')) as Partial<ModelSettings>;

export const useModelSettingsStore = create<ModelSettings>(initializer);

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
  draft.setState(values(useModelSettingsStore.getState()));
  return draft;
}
