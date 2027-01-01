// SPDX-License-Identifier: Apache-2.0
// @ts-expect-error Node's direct TypeScript test runner requires the explicit extension.
import { DECISION_PROVIDERS, decisionServerKey, defaultDecisionProvider, type DecisionModelId } from './decision-providers.ts';
import type { SavedKeys } from './connections';
import type { PromptOverrides } from './prompts';

export type PortfolioProvider = 'openai' | 'gemini' | 'azure-openai' | 'bedrock' | 'groq' | 'openrouter';

/** OpenAI-compatible providers. A server key for one is shared by all users: experimental, limited, fixed model. A user's own key picks from `models`. */
export const SHARED_KEY_PROVIDERS = {
  groq: { label: 'Groq', baseUrl: 'https://api.groq.com/openai/v1', keyEnv: 'GROQ_API_KEY', modelEnv: 'GROQ_MODEL_ID', defaultModel: 'openai/gpt-oss-120b', models: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'], keysUrl: 'https://console.groq.com/keys' },
  openrouter: { label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', keyEnv: 'OPENROUTER_API_KEY', modelEnv: 'OPENROUTER_MODEL_ID', defaultModel: 'openai/gpt-4.1-mini', models: ['openai/gpt-4.1-mini', 'openai/gpt-oss-120b', 'anthropic/claude-haiku-5.5', 'anthropic/claude-sonnet-5.6', 'google/gemini-3.8-flash'], keysUrl: 'https://openrouter.ai/keys' },
} as const;
export type SharedKeyProvider = keyof typeof SHARED_KEY_PROVIDERS;
export function isSharedKeyProvider(provider: unknown): provider is SharedKeyProvider {
  return provider === 'groq' || provider === 'openrouter';
}

export const DEFAULT_MODEL_IDS: Record<PortfolioProvider, string> = {
  openai: 'gpt-4.1-mini', gemini: 'gemini-2.5-flash', 'azure-openai': '', bedrock: '',
  groq: SHARED_KEY_PROVIDERS.groq.defaultModel, openrouter: SHARED_KEY_PROVIDERS.openrouter.defaultModel,
};

/** Where OpenAI requests go. OPENAI_COMPATIBLE_BASE_URL (such as a local Ollama) applies to the server's key only: a user's own key always goes to OpenAI. */
export function openAiBaseUrl(env: Record<string, string | undefined>, ownKey: string | undefined): string {
  return ((!ownKey?.trim() && env.OPENAI_COMPATIBLE_BASE_URL?.trim()) || 'https://api.openai.com/v1').replace(/\/+$/, '');
}

/** The model for an OpenAI request. OPENAI_MODEL_ID names a model on the OPENAI_COMPATIBLE_BASE_URL server, which a user's own OpenAI key cannot use. */
export function openAiModel(env: Record<string, string | undefined>, ownKey: string | undefined, requested: string | undefined): string {
  const serverModel = env.OPENAI_MODEL_ID?.trim();
  const wanted = requested?.trim() || serverModel;
  if (ownKey?.trim() && env.OPENAI_COMPATIBLE_BASE_URL?.trim() && wanted === serverModel) return DEFAULT_MODEL_IDS.openai;
  return wanted || DEFAULT_MODEL_IDS.openai;
}

/** The model for one request: the server's choice, unless the caller's own key picked a listed one. */
export function sharedProviderModel(provider: SharedKeyProvider, env: Record<string, string | undefined>, ownKey: string | undefined, requested: string | undefined): string {
  const { modelEnv, defaultModel, models } = SHARED_KEY_PROVIDERS[provider];
  const serverModel = env[modelEnv]?.trim() || defaultModel;
  const wanted = requested?.trim();
  return ownKey?.trim() && wanted && (models as readonly string[]).includes(wanted) ? wanted : serverModel;
}

/** What to show instead of a shared-key provider error that hit a limit or names the server's account; otherwise undefined. */
export function sharedKeyLimitMessage(provider: unknown, credential: string | undefined, error: unknown): string | undefined {
  if (!isSharedKeyProvider(provider) || credential?.trim()) return undefined;
  const reason = error instanceof Error ? error.message : String(error);
  const limited = /rate.?limit|too many requests|quota|credits|request too large|tokens per minute|\bTPM\b|\b(402|429)\b/i.test(reason);
  const { label } = SHARED_KEY_PROVIDERS[provider];
  if (!limited) {
    if (!/\borg[_-][a-z0-9]|organization|billing|api.?key|bearer|console\.groq|openrouter\.ai/i.test(reason)) return undefined;
    console.error(`Shared ${label} key request failed:`, reason);
    return `The shared free ${label} key could not complete this request. Try again, or add your own ${label} API key in Settings.`;
  }
  return `The shared free ${label} key has reached its usage limit. Add your own ${label} API key in Settings to continue, or try again later.`;
}

/** `ownKeyModelId` is the model to offer with a user's own key, when the server's model is not available to it. */
export type ServerProviderDetails = { modelId: string; ownKeyModelId?: string; endpoint?: string; region?: string };

export type PublicProviderConfig = {
  configured: boolean;
  provider: PortfolioProvider;
  modelId: string;
  /** Every provider the server holds credentials for, so that Settings can offer each one. */
  decisionServerKeys?: DecisionModelId[];
  decisionDefault?: DecisionModelId;
  serverProviders?: Partial<Record<PortfolioProvider, ServerProviderDetails>>;
  endpoint?: string;
  region?: string;
  mem0ProjectId?: string;
  integrations?: Record<'tavily' | 'exa' | 'parallel' | 'firecrawl' | 'typesafe' | 'mem0' | 'neon' | 'decision' | 'neo4j' | 'falkordb' | 'graphify', boolean>;
  graphProvider?: 'graphify' | 'neo4j' | 'falkordb';
  graphifyRepository?: string;
  /** Keys saved to the account, without their values. `keys` is missing when they could not be read. */
  savedKeys?: { available: boolean; keys?: SavedKeys };
  /** `edited` is left out when the saved prompts could not be read. */
  prompts?: { available: boolean; edited?: PromptOverrides };
  observability?: { provider: 'none' | 'langfuse' | 'braintrust'; langfuse: boolean; braintrust: boolean; captureContent: boolean };
};

export function publicProviderConfig(env: Record<string, string | undefined>): PublicProviderConfig {
  const integrations = { tavily: Boolean(env.TAVILY_API_KEY?.trim()), exa: Boolean(env.EXA_API_KEY?.trim()), parallel: Boolean(env.PARALLEL_API_KEY?.trim()), firecrawl: Boolean(env.FIRECRAWL_API_KEY?.trim()), typesafe: Boolean(env.TYPESAFE_API_KEY?.trim()), mem0: Boolean(env.MEM0_API_KEY?.trim()), neon: Boolean(env.DATABASE_URL?.trim()), decision: Boolean(decisionServerKey(env, defaultDecisionProvider(env))), neo4j: Boolean(env.NEO4J_URI?.trim() && env.NEO4J_USERNAME?.trim() && env.NEO4J_PASSWORD?.trim()), falkordb: Boolean(env.FALKORDB_URL?.trim() && env.FALKORDB_GRAPH?.trim()), graphify: Boolean(env.ECG_PROVIDER === 'graphify' && env.ECG_MCP_TOKEN?.trim()) };
  const decisionServerKeys = (Object.keys(DECISION_PROVIDERS) as DecisionModelId[]).filter((id) => decisionServerKey(env, id));
  const decisionDefault = defaultDecisionProvider(env);
  const graphProvider: PublicProviderConfig['graphProvider'] = env.ECG_PROVIDER === 'graphify' || env.ECG_PROVIDER === 'neo4j' || env.ECG_PROVIDER === 'falkordb' ? env.ECG_PROVIDER : undefined;
  const graphifyRepository = env.ECG_GRAPHIFY_REPOSITORY?.trim();
  const mem0ProjectId = env.MEM0_PROJECT_ID?.trim();
  const observability: NonNullable<PublicProviderConfig['observability']> = {
    provider: env.OBSERVABILITY_PROVIDER === 'none' || env.OBSERVABILITY_PROVIDER === 'langfuse' || env.OBSERVABILITY_PROVIDER === 'braintrust' ? env.OBSERVABILITY_PROVIDER : env.LANGFUSE_PUBLIC_KEY && env.LANGFUSE_SECRET_KEY ? 'langfuse' : env.BRAINTRUST_API_KEY && env.BRAINTRUST_PROJECT_ID ? 'braintrust' : 'none',
    langfuse: Boolean(env.LANGFUSE_PUBLIC_KEY?.trim() && env.LANGFUSE_SECRET_KEY?.trim()),
    braintrust: Boolean(env.BRAINTRUST_API_KEY?.trim() && env.BRAINTRUST_PROJECT_ID?.trim()),
    captureContent: env.OBSERVABILITY_CAPTURE_CONTENT === 'true',
  };
  const requested = env.AI_PROVIDER?.trim();
  const serverProviders: Partial<Record<PortfolioProvider, ServerProviderDetails>> = {};
  if (env.OPENAI_API_KEY?.trim()) serverProviders.openai = { modelId: openAiModel(env, undefined, undefined), ...(env.OPENAI_COMPATIBLE_BASE_URL?.trim() ? { ownKeyModelId: DEFAULT_MODEL_IDS.openai } : {}) };
  if (env.AZURE_OPENAI_API_KEY?.trim() && env.AZURE_OPENAI_ENDPOINT?.trim()) serverProviders['azure-openai'] = { modelId: env.AZURE_OPENAI_DEPLOYMENT?.trim() || env.OPENAI_MODEL_ID?.trim() || '', endpoint: env.AZURE_OPENAI_ENDPOINT.trim() };
  if (env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) serverProviders.gemini = { modelId: env.GEMINI_MODEL_ID?.trim() || DEFAULT_MODEL_IDS.gemini };
  const region = env.AWS_REGION?.trim() || env.AWS_DEFAULT_REGION?.trim();
  if ((env.AWS_BEARER_TOKEN_BEDROCK?.trim() || (env.AWS_ACCESS_KEY_ID?.trim() && env.AWS_SECRET_ACCESS_KEY?.trim())) && region && env.BEDROCK_MODEL_ID?.trim()) serverProviders.bedrock = { modelId: env.BEDROCK_MODEL_ID.trim(), region };
  for (const id of ['groq', 'openrouter'] as const) {
    const { keyEnv, modelEnv, defaultModel } = SHARED_KEY_PROVIDERS[id];
    if (env[keyEnv]?.trim()) serverProviders[id] = { modelId: env[modelEnv]?.trim() || defaultModel };
  }

  const shared = { integrations, mem0ProjectId, graphProvider, graphifyRepository, observability, serverProviders, decisionServerKeys, decisionDefault };
  // An explicit AI_PROVIDER wins; otherwise the first provider with server credentials.
  const provider = (requested || (['openai', 'azure-openai', 'gemini', 'groq', 'openrouter'] as const).find((id) => serverProviders[id]) || 'openai') as PortfolioProvider;
  const details = serverProviders[provider];
  if (details) return { configured: true, provider, ...details, ...shared };
  if (provider === 'bedrock') return { configured: false, provider, modelId: env.BEDROCK_MODEL_ID?.trim() || '', region, ...shared };
  if (isSharedKeyProvider(provider)) return { configured: false, provider, modelId: DEFAULT_MODEL_IDS[provider], ...shared };
  return { configured: false, provider: 'openai', modelId: DEFAULT_MODEL_IDS.openai, ...shared };
}
