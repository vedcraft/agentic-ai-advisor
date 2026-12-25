import { create } from 'zustand';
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
};

export const useModelSettingsStore = create<ModelSettings>((set) => ({
  provider: 'openai', modelId: 'gpt-4.1-mini', credential: '', endpoint: '', region: '', tavilyApiKey: '', typesafeApiKey: '', mem0ApiKey: '', mem0ProjectId: '', neonDatabaseUrl: '', decisionApiKey: '', decisionModel: '', decisionEndpoint: '', decisionDeployment: '', graphProvider: 'none', neo4jUri: '', neo4jUsername: '', neo4jPassword: '', neo4jDatabase: '', falkorUrl: '', falkorGraph: '', graphMcpUrl: '', graphMcpToken: '', graphMcpTool: '', graphifyRepository: '', observabilityProvider: 'none', langfusePublicKey: '', langfuseSecretKey: '', braintrustApiKey: '', braintrustProjectId: '', observabilityCaptureContent: false, serverObservability: { provider: 'none', langfuse: false, braintrust: false, captureContent: false }, serverIntegrations: { tavily: false, typesafe: false, mem0: false, neon: false, decision: false, neo4j: false, falkordb: false, graphify: false },
  configured: false, loaded: false, customized: false, open: false,
  applyConfig: (config) => set((state) => state.customized ? { loaded: true, configured: config.configured, serverIntegrations: config.integrations || state.serverIntegrations, serverObservability: config.observability || state.serverObservability, mem0ProjectId: state.mem0ProjectId || config.mem0ProjectId || '', graphProvider: state.graphProvider !== 'none' ? state.graphProvider : config.graphProvider || 'none', graphifyRepository: state.graphifyRepository || config.graphifyRepository || '', observabilityProvider: state.observabilityProvider !== 'none' ? state.observabilityProvider : config.observability?.provider || 'none' } : {
    provider: config.provider, modelId: config.modelId, endpoint: config.endpoint || '', region: config.region || '',
    configured: config.configured, loaded: true, serverIntegrations: config.integrations || state.serverIntegrations, serverObservability: config.observability || state.serverObservability, mem0ProjectId: config.mem0ProjectId || '', graphProvider: config.graphProvider || 'none', graphifyRepository: config.graphifyRepository || '', observabilityProvider: config.observability?.provider || 'none', observabilityCaptureContent: config.observability?.captureContent || false,
  }),
  setProvider: (provider) => set({ provider, modelId: provider === 'gemini' ? 'gemini-2.5-flash' : provider === 'openai' ? 'gpt-4.1-mini' : '', credential: '', endpoint: '', region: '', configured: false, customized: true }),
  setModelId: (modelId) => set({ modelId, customized: true }),
  setCredential: (credential) => set({ credential, customized: true }),
  setEndpoint: (endpoint) => set({ endpoint, customized: true }),
  setRegion: (region) => set({ region, customized: true }),
  setIntegration: (key, value) => set(key === 'graphProvider' ? { graphProvider: value as GraphProvider, graphMcpUrl: '', graphMcpToken: '', graphMcpTool: '' } : key === 'observabilityProvider' ? { observabilityProvider: value as ModelSettings['observabilityProvider'], customized: true } : { [key]: value }),
  setObservabilityCaptureContent: (value) => set({ observabilityCaptureContent: value }),
  openSettings: () => set({ open: true }),
  closeSettings: () => set({ open: false }),
}));
