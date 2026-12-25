export type PortfolioProvider = 'openai' | 'gemini' | 'azure-openai' | 'bedrock';

export type PublicProviderConfig = {
  configured: boolean;
  provider: PortfolioProvider;
  modelId: string;
  endpoint?: string;
  region?: string;
  mem0ProjectId?: string;
  integrations?: Record<'tavily' | 'typesafe' | 'mem0' | 'neon' | 'decision' | 'neo4j' | 'falkordb' | 'graphify', boolean>;
  graphProvider?: 'graphify' | 'neo4j' | 'falkordb';
  graphifyRepository?: string;
  observability?: { provider: 'none' | 'langfuse' | 'braintrust'; langfuse: boolean; braintrust: boolean; captureContent: boolean };
};

export function publicProviderConfig(env: Record<string, string | undefined>): PublicProviderConfig {
  const integrations = { tavily: Boolean(env.TAVILY_API_KEY?.trim()), typesafe: Boolean(env.TYPESAFE_API_KEY?.trim()), mem0: Boolean(env.MEM0_API_KEY?.trim()), neon: Boolean(env.DATABASE_URL?.trim()), decision: Boolean(env.MICROSOFT_DECISION_API_KEY?.trim() || env.TYPESAFE_API_KEY?.trim()), neo4j: Boolean(env.NEO4J_URI?.trim() && env.NEO4J_USERNAME?.trim() && env.NEO4J_PASSWORD?.trim()), falkordb: Boolean(env.FALKORDB_URL?.trim() && env.FALKORDB_GRAPH?.trim()), graphify: Boolean(env.ECG_PROVIDER === 'graphify' && env.ECG_MCP_TOKEN?.trim()) };
  const graphProvider = env.ECG_PROVIDER === 'graphify' || env.ECG_PROVIDER === 'neo4j' || env.ECG_PROVIDER === 'falkordb' ? env.ECG_PROVIDER : undefined;
  const graphifyRepository = env.ECG_GRAPHIFY_REPOSITORY?.trim();
  const mem0ProjectId = env.MEM0_PROJECT_ID?.trim();
  const observability: NonNullable<PublicProviderConfig['observability']> = {
    provider: env.OBSERVABILITY_PROVIDER === 'none' || env.OBSERVABILITY_PROVIDER === 'langfuse' || env.OBSERVABILITY_PROVIDER === 'braintrust' ? env.OBSERVABILITY_PROVIDER : env.LANGFUSE_PUBLIC_KEY && env.LANGFUSE_SECRET_KEY ? 'langfuse' : env.BRAINTRUST_API_KEY && env.BRAINTRUST_PROJECT_ID ? 'braintrust' : 'none',
    langfuse: Boolean(env.LANGFUSE_PUBLIC_KEY?.trim() && env.LANGFUSE_SECRET_KEY?.trim()),
    braintrust: Boolean(env.BRAINTRUST_API_KEY?.trim() && env.BRAINTRUST_PROJECT_ID?.trim()),
    captureContent: env.OBSERVABILITY_CAPTURE_CONTENT === 'true',
  };
  const requested = env.AI_PROVIDER?.trim();
  const azureReady = Boolean(env.AZURE_OPENAI_API_KEY?.trim() && env.AZURE_OPENAI_ENDPOINT?.trim());
  const openaiReady = Boolean(env.OPENAI_API_KEY?.trim());
  const geminiReady = Boolean(env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
  const bedrockReady = Boolean((env.AWS_BEARER_TOKEN_BEDROCK?.trim() || (env.AWS_ACCESS_KEY_ID?.trim() && env.AWS_SECRET_ACCESS_KEY?.trim())) && (env.AWS_REGION?.trim() || env.AWS_DEFAULT_REGION?.trim()) && env.BEDROCK_MODEL_ID?.trim());
  if (requested === 'bedrock') return { configured: bedrockReady, provider: 'bedrock', modelId: env.BEDROCK_MODEL_ID?.trim() || '', region: env.AWS_REGION?.trim() || env.AWS_DEFAULT_REGION?.trim(), integrations, mem0ProjectId, graphProvider, graphifyRepository, observability };
  if ((requested === 'azure-openai' || (!requested && azureReady && !openaiReady)) && azureReady) {
    return { configured: true, provider: 'azure-openai', modelId: env.AZURE_OPENAI_DEPLOYMENT?.trim() || env.OPENAI_MODEL_ID?.trim() || '', endpoint: env.AZURE_OPENAI_ENDPOINT?.trim(), integrations, mem0ProjectId, graphProvider, graphifyRepository, observability };
  }
  if ((requested === 'gemini' || (!requested && geminiReady && !openaiReady && !azureReady)) && geminiReady) {
    return { configured: true, provider: 'gemini', modelId: env.GEMINI_MODEL_ID?.trim() || 'gemini-2.5-flash', integrations, mem0ProjectId, graphProvider, graphifyRepository, observability };
  }
  if ((!requested || requested === 'openai') && openaiReady) {
    return { configured: true, provider: 'openai', modelId: env.OPENAI_MODEL_ID?.trim() || 'gpt-4.1-mini', integrations, mem0ProjectId, graphProvider, graphifyRepository, observability };
  }
  return { configured: false, provider: 'openai', modelId: 'gpt-4.1-mini', integrations, mem0ProjectId, graphProvider, graphifyRepository, observability };
}
