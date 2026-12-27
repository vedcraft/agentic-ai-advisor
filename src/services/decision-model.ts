// SPDX-License-Identifier: Apache-2.0
// Builds a decision model client for the chosen provider.
import 'server-only';
import { TypeSafeClient } from '@typesafe-ai/sdk';
import { isDemo } from './demo/context';
import { DEMO_DECISION_MODEL, mockDecision } from './demo/mock';
import { DECISION_PROVIDERS, fromOpenAiDecisions, resolveDecisionConfig, toOpenAiDecisions, type DecisionModelConfig, type SystemOneInput, type SystemOneResult } from './decision-providers';

export type { DecisionModelConfig, DecisionModelId } from './decision-providers';

export function getDecisionModelConfig(headers: Headers): DecisionModelConfig {
  if (isDemo()) return { provider: 'jev', apiKey: 'demo', model: DEMO_DECISION_MODEL };
  return resolveDecisionConfig(headers, process.env);
}

function destination(config: DecisionModelConfig): { url: string; headers: Record<string, string>; model: string } {
  const { label } = DECISION_PROVIDERS[config.provider];
  if (!config.apiKey) throw new Error(`${label} needs an API key.`);
  if (config.provider === 'microsoft-decision-1') {
    if (!config.endpoint || !config.deployment) throw new Error('Microsoft Decision-1 needs an API key, Foundry endpoint, and deployment name.');
    return { url: `${config.endpoint.replace(/\/+$/, '')}/providers/microsoft/v1/systemone`, headers: { 'api-key': config.apiKey }, model: config.deployment };
  }
  const headers = { Authorization: `Bearer ${config.apiKey}` };
  if (config.provider === 'cloudflare') {
    if (!/^[a-f0-9]{32}$/i.test(config.endpoint ?? '')) throw new Error('Cloudflare Clef needs a 32-character account ID.');
    return { url: `https://api.cloudflare.com/client/v4/accounts/${config.endpoint}/ai/run/@cf/cloudflare/${config.model}`, headers, model: config.model! };
  }
  return { url: DECISION_PROVIDERS[config.provider].url, headers, model: config.model! };
}

export function createDecisionModel(config: DecisionModelConfig): { systemOne(input: SystemOneInput): Promise<SystemOneResult> } {
  if (isDemo()) return { systemOne: async (input) => mockDecision(input) };
  if (config.provider === 'jev') {
    const client = new TypeSafeClient({ logLevel: 'warn', apiKey: config.apiKey });
    return { systemOne: (input) => client.systemOne(input as Parameters<TypeSafeClient['systemOne']>[0]) as unknown as Promise<SystemOneResult> };
  }
  const { url, headers, model } = destination(config);
  const { label, format } = DECISION_PROVIDERS[config.provider];
  return {
    async systemOne(input) {
      const response = await fetch(url, { method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(format === 'openai' ? toOpenAiDecisions(input, model) : { model, ...input }), signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`${label} request failed (${response.status})`);
      const body = await response.json();
      if (format === 'openai') return fromOpenAiDecisions(body);
      // Cloudflare's REST API wraps the model output in `result`.
      const payload = (body.result ?? body) as SystemOneResult;
      if (!payload.answers) throw new Error(`${label} returned an invalid decision response.`);
      return { answers: payload.answers, model: payload.model || model, usage: payload.usage ?? { input_tokens: 0, output_tokens: 0 } };
    },
  };
}
