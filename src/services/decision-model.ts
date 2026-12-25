import 'server-only';
import { TypeSafeClient } from '@typesafe-ai/sdk';

export type DecisionModelId = 'jev' | 'microsoft-decision-1';
export type DecisionModelConfig = { provider: DecisionModelId; apiKey?: string; endpoint?: string; deployment?: string };

type SystemOneInput = { state: unknown; questions: Record<string, unknown> };
type SystemOneResult = {
  answers: Record<string, unknown>;
  model: string;
  usage: { input_tokens: number; output_tokens: number; cost_usd?: number; costUsd?: number };
};

export function getDecisionModelConfig(headers: Headers): DecisionModelConfig {
  const requestedProvider = headers.get('x-decision-model');
  const provider = requestedProvider === 'microsoft-decision-1'
    ? 'microsoft-decision-1'
    : requestedProvider === 'jev'
      ? 'jev'
      : process.env.MICROSOFT_DECISION_API_KEY && process.env.MICROSOFT_DECISION_ENDPOINT && process.env.MICROSOFT_DECISION_DEPLOYMENT
        ? 'microsoft-decision-1'
        : 'jev';
  return {
    provider,
    apiKey: headers.get('x-decision-api-key')?.trim() || (provider === 'jev' ? headers.get('x-typesafe-api-key')?.trim() || process.env.TYPESAFE_API_KEY : process.env.MICROSOFT_DECISION_API_KEY),
    endpoint: (headers.get('x-decision-api-key')?.trim() && headers.get('x-decision-endpoint')?.trim()) || process.env.MICROSOFT_DECISION_ENDPOINT,
    deployment: headers.get('x-decision-deployment')?.trim() || process.env.MICROSOFT_DECISION_DEPLOYMENT,
  };
}

export function createDecisionModel(config: DecisionModelConfig) {
  if (config.provider === 'jev') return new TypeSafeClient({ logLevel: 'warn', apiKey: config.apiKey });
  if (!config.apiKey || !config.endpoint || !config.deployment) throw new Error('Microsoft Decision-1 needs an API key, Foundry endpoint, and deployment name.');
  const url = `${config.endpoint.replace(/\/+$/, '')}/providers/microsoft/v1/systemone`;
  return {
    async systemOne(input: SystemOneInput): Promise<SystemOneResult> {
      const response = await fetch(url, { method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json', 'api-key': config.apiKey! }, body: JSON.stringify({ model: config.deployment, ...input }), signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`Microsoft Decision-1 request failed (${response.status})`);
      const payload = await response.json() as SystemOneResult;
      if (!payload.answers || !payload.model || !payload.usage) throw new Error('Microsoft Decision-1 returned an invalid decision response.');
      return payload;
    },
  };
}
