// SPDX-License-Identifier: Apache-2.0
// One-shot text generation with whichever model provider the request selects.
import { createAmazonBedrock } from '@ai-sdk/amazon-bedrock';
import { generateText } from 'ai';
import { resolveChatProvider } from '@/services/chat-provider';
import { observeUsage } from '@/services/observability';
import { isDemo } from '@/services/demo/context';
import { mockText } from '@/services/demo/mock';
import { DEFAULT_MODEL_IDS, isSharedKeyProvider, openAiBaseUrl, openAiModel, sharedProviderModel, publicProviderConfig, type PortfolioProvider } from '@/services/provider-config';

export type Execution = { provider?: PortfolioProvider; modelId?: string; credential?: string; endpoint?: string; region?: string; apiVersion?: string };

const errorText = (value: unknown, fallback: string) => typeof value === 'string' && value.trim() ? value.trim().slice(0, 1500) : fallback;

/** The model a request will use, for tracing. */
export function modelNameFor(settings: Execution = {}): string {
  const provider = settings.provider ?? publicProviderConfig(process.env).provider;
  if (isSharedKeyProvider(provider)) return sharedProviderModel(provider, process.env, settings.credential, settings.modelId);
  if (provider === 'openai') return openAiModel(process.env, settings.credential, settings.modelId);
  if (settings.modelId) return settings.modelId;
  if (provider === 'bedrock') return process.env.BEDROCK_MODEL_ID || '';
  if (provider === 'azure-openai') return process.env.AZURE_OPENAI_DEPLOYMENT || process.env.OPENAI_MODEL_ID || 'gpt-4.1-mini';
  if (provider === 'gemini') return process.env.GEMINI_MODEL_ID || DEFAULT_MODEL_IDS.gemini;
  return DEFAULT_MODEL_IDS[provider];
}

async function completeChat(url: string, headers: Record<string, string>, payload: object, model: string, signal: AbortSignal): Promise<string> {
  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload), signal });
  const body = await response.json();
  if (!response.ok) throw new Error(`${errorText(body.error?.message, 'AI provider request failed.')} (${response.status})`);
  observeUsage({ model: body.model || model, inputTokens: body.usage?.prompt_tokens, outputTokens: body.usage?.completion_tokens, totalTokens: body.usage?.total_tokens });
  return body.choices?.[0]?.message?.content ?? '';
}

/** One-shot text generation with whichever provider the request selects. `signal` stops it before the 2 minute limit. */
export async function generateModelText(prompt: string, settings: Execution = {}, { json = false, signal }: { json?: boolean; signal?: AbortSignal } = {}): Promise<string> {
  if (isDemo()) return mockText(prompt);
  const timeout = AbortSignal.timeout(120_000);
  const stop = signal ? AbortSignal.any([signal, timeout]) : timeout;
  const provider = settings.provider ?? publicProviderConfig(process.env).provider;
  const model = modelNameFor(settings);
  if (isSharedKeyProvider(provider)) {
    const target = resolveChatProvider(process.env, settings.credential, { ...settings, provider });
    return completeChat(target.url, target.headers, { model: target.model, messages: [{ role: 'user', content: prompt }], ...(json ? { response_format: { type: 'json_object' } } : {}) }, target.model!, stop);
  }
  if (provider === 'bedrock') {
    const region = settings.region || process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION;
    if (!region) throw new Error('AWS region is required for Bedrock.');
    if (!model) throw new Error('Bedrock model ID is required.');
    if (!settings.credential && !process.env.AWS_BEARER_TOKEN_BEDROCK && !(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY)) throw new Error('Bedrock credentials are required.');
    const bedrock = createAmazonBedrock({ region, ...(settings.credential ? { apiKey: settings.credential } : {}) });
    const result = await generateText({ model: bedrock(model), prompt, abortSignal: stop });
    observeUsage({ model, inputTokens: result.usage.inputTokens, outputTokens: result.usage.outputTokens, totalTokens: result.usage.totalTokens });
    return result.text;
  }
  if (provider === 'gemini') {
    const key = settings.credential || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!key) throw new Error('Set GOOGLE_GENERATIVE_AI_API_KEY or provide a Gemini API key.');
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], ...(json ? { generationConfig: { responseMimeType: 'application/json' } } : {}) }),
      signal: stop,
    });
    const body = await response.json();
    if (!response.ok) throw new Error(errorText(body.error?.message, 'Gemini request failed.'));
    observeUsage({ model, inputTokens: body.usageMetadata?.promptTokenCount, outputTokens: body.usageMetadata?.candidatesTokenCount, totalTokens: body.usageMetadata?.totalTokenCount });
    return body.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }
  const key = settings.credential || (provider === 'azure-openai' ? process.env.AZURE_OPENAI_API_KEY : process.env.OPENAI_API_KEY);
  if (!key) throw new Error(provider === 'azure-openai' ? 'Azure OpenAI API key is required.' : 'OpenAI API key is required.');
  const base = (settings.credential && settings.endpoint) || process.env.AZURE_OPENAI_ENDPOINT || '';
  if (provider === 'azure-openai' && !base) throw new Error('Azure OpenAI endpoint is required.');
  const url = provider === 'azure-openai'
    ? base.replace(/\/$/, '') + '/openai/deployments/' + encodeURIComponent(model) + '/chat/completions?api-version=' + encodeURIComponent(settings.apiVersion || '2024-10-21')
    : `${openAiBaseUrl(process.env, settings.credential)}/chat/completions`;
  return completeChat(url,
    { 'Content-Type': 'application/json', [provider === 'azure-openai' ? 'api-key' : 'Authorization']: provider === 'azure-openai' ? key : 'Bearer ' + key },
    { ...(provider === 'openai' ? { model } : {}), messages: [{ role: 'user', content: prompt }], ...(json ? { response_format: { type: 'json_object' } } : {}) }, model, stop);
}
