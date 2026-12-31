// SPDX-License-Identifier: Apache-2.0
/**
 * Decision (System One) providers. Client-safe: Settings reads the registry, the server resolves a request.
 * `format` is the wire shape: `systemone` is the TypeSafe contract, `openai` is OpenAI's Decisions API.
 */
export const DECISION_PROVIDERS = {
  jev: { label: 'Jev (TypeSafe)', keyEnv: 'TYPESAFE_API_KEY', format: 'systemone', url: '', models: [] },
  'microsoft-decision-1': { label: 'Microsoft Decision-1', keyEnv: 'MICROSOFT_DECISION_API_KEY', format: 'systemone', url: '', models: [] },
  openrouter: { label: 'OpenRouter', keyEnv: 'OPENROUTER_API_KEY', format: 'systemone', url: 'https://openrouter.ai/api/v1/decisions', models: ['perplexity/pplx-decider-v1.3:free', 'typesafe/jev-1.14'] },
  openai: { label: 'OpenAI Decisions', keyEnv: 'OPENAI_API_KEY', format: 'openai', url: 'https://api.openai.com/v1/decisions', models: ['gpt-6-luna'] },
  perplexity: { label: 'Perplexity Decider', keyEnv: 'PERPLEXITY_API_KEY', format: 'systemone', url: 'https://api.perplexity.ai/v1/decisions', models: ['pplx-decider-v1.3', 'pplx-decider-latest'] },
  cloudflare: { label: 'Cloudflare Clef', keyEnv: 'CLOUDFLARE_AI_API_TOKEN', format: 'systemone', url: '', models: ['clef-flash', 'clef', 'clef-omni'] },
  vercel: { label: 'Vercel AI Gateway', keyEnv: 'AI_GATEWAY_API_KEY', format: 'openai', url: 'https://ai-gateway.vercel.sh/v1/decisions', models: ['liquid/d1'] },
} as const;

export type DecisionModelId = keyof typeof DECISION_PROVIDERS;
export type DecisionModelConfig = { provider: DecisionModelId; apiKey?: string; endpoint?: string; deployment?: string; model?: string; shared?: boolean };

export function isDecisionModelId(value: unknown): value is DecisionModelId {
  return typeof value === 'string' && Object.hasOwn(DECISION_PROVIDERS, value);
}

type Env = Record<string, string | undefined>;

/** The server's key for a provider. With OPENAI_COMPATIBLE_BASE_URL set, OPENAI_API_KEY belongs to that server, not to OpenAI. */
export function decisionServerKey(env: Env, provider: DecisionModelId): string | undefined {
  if (provider === 'openai' && env.OPENAI_COMPATIBLE_BASE_URL?.trim()) return undefined;
  return env[DECISION_PROVIDERS[provider].keyEnv]?.trim() || undefined;
}

/** The provider used when the request names none. Others are used only when chosen, so no key is spent by surprise. */
export function defaultDecisionProvider(env: Env): DecisionModelId {
  const chosen = env.DECISION_PROVIDER?.trim();
  if (isDecisionModelId(chosen)) return chosen;
  if (env.MICROSOFT_DECISION_API_KEY && env.MICROSOFT_DECISION_ENDPOINT && env.MICROSOFT_DECISION_DEPLOYMENT) return 'microsoft-decision-1';
  if (env.TYPESAFE_API_KEY?.trim()) return 'jev';
  return env.OPENROUTER_API_KEY?.trim() ? 'openrouter' : 'jev';
}

export function resolveDecisionConfig(headers: Headers, env: Env): DecisionModelConfig {
  const header = (name: string) => headers.get(name)?.trim() || undefined;
  const requested = header('x-decision-model');
  const fallback = defaultDecisionProvider(env);
  const provider = isDecisionModelId(requested) ? requested : fallback;
  const { models } = DECISION_PROVIDERS[provider];
  // A typed key belongs to the provider it was entered for, never to whichever is the default.
  const ownKey = (isDecisionModelId(requested) ? header('x-decision-api-key') : undefined)
    || (provider === 'jev' ? header('x-typesafe-api-key') : undefined);

  const listed = models as readonly string[];
  const serverModel = (provider === 'openrouter' ? env.OPENROUTER_DECISION_MODEL?.trim() : undefined)
    || (provider === fallback ? env.DECISION_MODEL?.trim() : undefined)
    || listed[0];
  const wanted = header('x-decision-model-name');
  // Only the caller's own key may choose among models.
  const model = ownKey && wanted && listed.includes(wanted) ? wanted : serverModel;

  const sessionEndpoint = ownKey ? header('x-decision-endpoint') : undefined;
  return {
    provider,
    apiKey: ownKey || decisionServerKey(env, provider),
    // For Cloudflare the "endpoint" is the account ID; for Microsoft it is the Foundry URL.
    endpoint: sessionEndpoint || (provider === 'cloudflare' ? env.CLOUDFLARE_ACCOUNT_ID?.trim() : env.MICROSOFT_DECISION_ENDPOINT),
    deployment: header('x-decision-deployment') || env.MICROSOFT_DECISION_DEPLOYMENT,
    model,
    shared: provider === 'openrouter' && !ownKey && Boolean(decisionServerKey(env, provider)),
  };
}

type Question = { type: string; instructions?: unknown; criteria?: unknown };
export type SystemOneInput = { state: unknown; questions: Record<string, unknown> };
export type SystemOneResult = {
  answers: Record<string, unknown>;
  model: string;
  usage: { input_tokens: number; output_tokens: number; cost_usd?: number; costUsd?: number };
};

const text = (value: unknown) => typeof value === 'string' ? value : JSON.stringify(value);

/** Translate a System One request into OpenAI's Decisions shape. */
export function toOpenAiDecisions(input: SystemOneInput, model: string) {
  const questions = Object.entries(input.questions as Record<string, Question>).map(([name, question]) => {
    const instructions = text(question.instructions ?? name);
    if (question.type === 'choice') return { type: 'choice', name, instructions, choices: Object.entries(question.criteria as Record<string, unknown>).map(([value, description]) => ({ value, ...(description ? { description: text(description) } : {}) })) };
    if (question.type === 'score') return { type: 'score', name, instructions, levels: (question.criteria as unknown[]).map((description, index) => ({ label: String(index), description: text(description) })) };
    return { type: 'predicate', name, instructions: question.criteria ? `${instructions} Criteria: ${text(question.criteria)}` : instructions };
  });
  return { model, input: [{ role: 'user', content: [{ type: 'input_json', data: input.state }] }], questions };
}

type OpenAiAnswer = { type: string; name: string; probability?: number; choice?: unknown; score?: number; confidence?: number; probabilities?: Array<{ value: unknown; probability: number }> };

/** Translate OpenAI-shaped answers back. A refused question is left out, which callers treat as unanswered. */
export function fromOpenAiDecisions(payload: { answers?: unknown; model?: string; usage?: SystemOneResult['usage'] }): SystemOneResult {
  if (!Array.isArray(payload.answers) || !payload.model || !payload.usage) throw new Error('The decision model returned an invalid response.');
  const answers: Record<string, unknown> = {};
  for (const answer of payload.answers as OpenAiAnswer[]) {
    const probabilities = Object.fromEntries((answer.probabilities ?? []).map((item) => [String(item.value), item.probability]));
    const confidence = answer.confidence ?? Math.max(0, ...Object.values(probabilities));
    if (answer.type === 'predicate') answers[answer.name] = { type: 'noul', noul: answer.probability };
    else if (answer.type === 'choice') answers[answer.name] = { type: 'choice', choice: String(answer.choice), confidence, probabilities };
    else if (answer.type === 'score') answers[answer.name] = { type: 'score', score: answer.score, confidence, probabilities };
  }
  return { answers, model: payload.model, usage: payload.usage };
}
