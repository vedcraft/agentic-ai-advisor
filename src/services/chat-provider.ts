// SPDX-License-Identifier: Apache-2.0
// @ts-expect-error Node's direct TypeScript test runner requires the explicit extension.
import { SHARED_KEY_PROVIDERS, openAiBaseUrl, isSharedKeyProvider, sharedProviderModel, type PortfolioProvider } from './provider-config.ts';

type ChatEnvironment = Record<string, string | undefined>;

export type ChatProvider = {
  provider: PortfolioProvider;
  url: string;
  headers: Record<string, string>;
  model?: string;
};

/** Resolve model destination and matching credentials for one chat request. */
export function resolveChatProvider(env: ChatEnvironment, sessionKey = '', overrides: { provider?: string; modelId?: string; endpoint?: string; region?: string } = {}): ChatProvider {
  const onlySharedKey = !env.OPENAI_API_KEY?.trim() && !env.AZURE_OPENAI_API_KEY?.trim() && !env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() && !sessionKey.trim();
  const selected = overrides.provider || env.AI_PROVIDER?.trim()
    || (onlySharedKey ? (env.GROQ_API_KEY?.trim() ? 'groq' : env.OPENROUTER_API_KEY?.trim() ? 'openrouter' : undefined) : undefined);
  const azure = selected === 'azure-openai'
    || (!selected && Boolean(env.AZURE_OPENAI_API_KEY?.trim()) && !env.OPENAI_API_KEY?.trim());

  if (isSharedKeyProvider(selected)) {
    const { label, baseUrl, keyEnv } = SHARED_KEY_PROVIDERS[selected];
    const ownKey = sessionKey.trim();
    const key = ownKey || env[keyEnv]?.trim();
    if (!key) throw new Error(`Set ${keyEnv} or enter your ${label} API key in Settings.`);
    const model = sharedProviderModel(selected, env, ownKey, overrides.modelId);
    return { provider: selected, url: `${baseUrl}/chat/completions`, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, model };
  }

  if (selected === 'bedrock') {
    const region = overrides.region?.trim() || env.AWS_REGION?.trim() || env.AWS_DEFAULT_REGION?.trim();
    const model = overrides.modelId?.trim() || env.BEDROCK_MODEL_ID?.trim();
    if (!region) throw new Error('Set AWS_REGION or enter an AWS region in Settings.');
    if (!model) throw new Error('Set BEDROCK_MODEL_ID or enter a Bedrock model ID in Settings.');
    if (!sessionKey.trim() && !env.AWS_BEARER_TOKEN_BEDROCK?.trim() && !(env.AWS_ACCESS_KEY_ID?.trim() && env.AWS_SECRET_ACCESS_KEY?.trim())) throw new Error('Configure Bedrock credentials on the server or enter a Bedrock API key in Settings.');
    return { provider: 'bedrock', url: `https://bedrock-runtime.${region}.amazonaws.com`, headers: {}, model };
  }

  if (selected === 'gemini') {
    const key = sessionKey.trim() || env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
    if (!key) throw new Error('Set GOOGLE_GENERATIVE_AI_API_KEY or enter a Gemini key in Settings.');
    const model = overrides.modelId?.trim() || env.GEMINI_MODEL_ID?.trim() || 'gemini-2.5-flash';
    return { provider: 'gemini', url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, headers: { 'Content-Type': 'application/json' } };
  }

  if (azure) {
    const key = sessionKey.trim() || env.AZURE_OPENAI_API_KEY?.trim();
    const endpoint = (sessionKey.trim() && overrides.endpoint?.trim()) || env.AZURE_OPENAI_ENDPOINT?.trim();
    const deployment = overrides.modelId?.trim() || env.AZURE_OPENAI_DEPLOYMENT?.trim() || env.OPENAI_MODEL_ID?.trim();
    if (!key) throw new Error('Set AZURE_OPENAI_API_KEY or enter an Azure OpenAI key for this session.');
    if (!endpoint) throw new Error('Set AZURE_OPENAI_ENDPOINT to use Azure OpenAI chat.');
    if (!deployment) throw new Error('Set AZURE_OPENAI_DEPLOYMENT to the Azure deployment name.');
    const version = env.AZURE_OPENAI_API_VERSION?.trim() || '2024-10-21';
    return {
      provider: 'azure-openai',
      url: `${endpoint.replace(/\/+$/, '')}/openai/deployments/${encodeURIComponent(deployment)}/chat/completions?api-version=${encodeURIComponent(version)}`,
      headers: { 'Content-Type': 'application/json', 'api-key': key },
    };
  }

  const ownKey = sessionKey.trim();
  const key = ownKey || env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error('Set OPENAI_API_KEY, or configure Azure OpenAI with AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, and AZURE_OPENAI_DEPLOYMENT.');
  return {
    provider: 'openai',
    url: `${openAiBaseUrl(env, ownKey)}/chat/completions`,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    model: overrides.modelId?.trim() || env.OPENAI_MODEL_ID?.trim() || 'gpt-4.1-mini',
  };
}
