import { create, createStore, type StateCreator } from 'zustand';
import type { PortfolioProvider, PublicProviderConfig } from '@/services/provider-config';
import type { GraphProvider } from '@/services/enterprise-context-graph';

type ModelSettings = {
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
  decisionModel: '' | 'jev' | 'microsoft-decision-1';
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
  server?: Pick<PublicProviderConfig, 'provider' | 'modelId' | 'endpoint' | 'region'>;
  applyConfig: (config: PublicProviderConfig) => void;
  setProvider: (provider: PortfolioProvider) => void;
  setModelId: (modelId: string) => void;
  setCredential: (credential: string) => void;
  setEndpoint: (endpoint: string) => void;
  setRegion: (region: string) => void;
  setIntegration: (key: 'tavilyApiKey' | 'typesafeApiKey' | 'mem0ApiKey' | 'mem0ProjectId' | 'neonDatabaseUrl' | 'decisionApiKey' | 'decisionModel' | 'decisionEndpoint' | 'decisionDeployment' | 'graphProvider' | 'neo4jUri' | 'neo4jUsername' | 'neo4jPassword' | 'neo4jDatabase' | 'falkorUrl' | 'falkorGraph' | 'graphMcpUrl' | 'graphMcpToken' | 'graphMcpTool' | 'graphifyRepository' | 'observabilityProvider' | 'langfusePublicKey' | 'langfuseSecretKey' | 'braintrustApiKey' | 'braintrustProjectId', value: string) => void;
  setObservabilityCaptureContent: (value: boolean) => void;
  openSettings: () => void;
  closeSettings: () => void;
  saveSettings: (draft: ModelSettings) => void;
};

const initializer: StateCreator<ModelSettings> = (set) => ({
  provider: 'openai', modelId: 'gpt-4.1-mini', credential: '', endpoint: '', region: '', tavilyApiKey: '', typesafeApiKey: '', mem0ApiKey: '', mem0ProjectId: '', neonDatabaseUrl: '', decisionApiKey: '', decisionModel: '', decisionEndpoint: '', decisionDeployment: '', graphProvider: 'none', neo4jUri: '', neo4jUsername: '', neo4jPassword: '', neo4jDatabase: '', falkorUrl: '', falkorGraph: '', graphMcpUrl: '', graphMcpToken: '', graphMcpTool: '', graphifyRepository: '', observabilityProvider: 'none', langfusePublicKey: '', langfuseSecretKey: '', braintrustApiKey: '', braintrustProjectId: '', observabilityCaptureContent: false, serverObservability: { provider: 'none', langfuse: false, braintrust: false, captureContent: false }, serverIntegrations: { tavily: false, typesafe: false, mem0: false, neon: false, decision: false, neo4j: false, falkordb: false, graphify: false },
  configured: false, loaded: false, customized: false, open: false,
  applyConfig: (config) => set((state) => state.customized ? { loaded: true, server: config.configured ? config : undefined, configured: config.configured && config.provider === state.provider, serverIntegrations: config.integrations || state.serverIntegrations, serverObservability: config.observability || state.serverObservability, mem0ProjectId: state.mem0ProjectId || config.mem0ProjectId || '', graphProvider: state.graphProvider !== 'none' ? state.graphProvider : config.graphProvider || 'none', graphifyRepository: state.graphifyRepository || config.graphifyRepository || '', observabilityProvider: state.observabilityProvider !== 'none' ? state.observabilityProvider : config.observability?.provider || 'none' } : {
    provider: config.provider, modelId: config.modelId, endpoint: config.endpoint || '', region: config.region || '',
    server: config.configured ? config : undefined, configured: config.configured, loaded: true, serverIntegrations: config.integrations || state.serverIntegrations, serverObservability: config.observability || state.serverObservability, mem0ProjectId: config.mem0ProjectId || '', graphProvider: config.graphProvider || 'none', graphifyRepository: config.graphifyRepository || '', observabilityProvider: config.observability?.provider || 'none', observabilityCaptureContent: config.observability?.captureContent || false,
  }),
  // Switching back to the server's provider restores its model and connection, not just the flag.
  setProvider: (provider) => set(({ server }) => ({ provider, credential: '', customized: true, ...(server?.provider === provider
    ? { modelId: server.modelId, endpoint: server.endpoint || '', region: server.region || '', configured: true }
    : { modelId: provider === 'gemini' ? 'gemini-2.5-flash' : provider === 'openai' ? 'gpt-4.1-mini' : '', endpoint: '', region: '', configured: false }) })),
  setModelId: (modelId) => set({ modelId, customized: true }),
  setCredential: (credential) => set({ credential, customized: true }),
  setEndpoint: (endpoint) => set({ endpoint, customized: true }),
  setRegion: (region) => set({ region, customized: true }),
  setIntegration: (key, value) => set(key === 'graphProvider' ? { graphProvider: value as GraphProvider, graphMcpUrl: '', graphMcpToken: '', graphMcpTool: '' } : key === 'observabilityProvider' ? { observabilityProvider: value as ModelSettings['observabilityProvider'], customized: true } : { [key]: value }),
  setObservabilityCaptureContent: (value) => set({ observabilityCaptureContent: value }),
  openSettings: () => set({ open: true }),
  closeSettings: () => set({ open: false }),
  saveSettings: (draft) => set({ ...values(draft), open: false }),
});

const values = (state: ModelSettings) => Object.fromEntries(Object.entries(state).filter(([, value]) => typeof value !== 'function')) as Partial<ModelSettings>;

export const useModelSettingsStore = create<ModelSettings>(initializer);

/** A private copy for the Settings form: nothing reaches the app until saveSettings. */
export function createSettingsDraft() {
  const draft = createStore<ModelSettings>(initializer);
  draft.setState(values(useModelSettingsStore.getState()));
  return draft;
}
