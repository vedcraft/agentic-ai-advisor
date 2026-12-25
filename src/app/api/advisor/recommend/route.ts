import { NextRequest, NextResponse } from 'next/server';
import { createAmazonBedrock } from '@ai-sdk/amazon-bedrock';
import { generateText } from 'ai';
import type { AdvisorRecommendation, AdvisorRequest, UseCase, ValueArea, PriorityRating } from '@/types';
import { recallMemory, rememberMemory } from '@/services/advisor-memory';
import { applyTypeSafePortfolioRanking, evaluateAdvisorWithDecisionModel } from '@/services/typesafe-advisor';
import { getDecisionModelConfig } from '@/services/decision-model';
import { observe, observeRequest, observeUsage } from '@/services/observability';

export const runtime = 'nodejs';

type Execution = { provider?: 'openai' | 'gemini' | 'azure-openai' | 'bedrock'; modelId?: string; credential?: string; endpoint?: string; region?: string; apiVersion?: string };
const areas = new Set<ValueArea>(['Productivity', 'Customer experience', 'Business growth', 'Marketing', 'Security']);
const ratings = new Set<PriorityRating>(['Low', 'Medium', 'High']);
const str = (value: unknown, fallback = ''): string => typeof value === 'string' ? value.trim().slice(0, 1500) : fallback;
const rating = (value: unknown): PriorityRating => ratings.has(value as PriorityRating) ? value as PriorityRating : 'Medium';
const fraction = (value: unknown, fallback: number): number => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
const investment = (value: unknown): number => typeof value === 'number' && Number.isFinite(value) ? Math.max(10_000, Math.min(20_000_000, value)) : 250_000;

function normalize(value: unknown): UseCase | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  if (!str(raw.title) || !str(raw.opportunity)) return null;
  const kind = raw.kind === 'revenue' ? 'revenue' : 'cost';
  return {
    dept: str(raw.dept, 'Operations'),
    valueArea: areas.has(raw.valueArea as ValueArea) ? raw.valueArea as ValueArea : 'Productivity',
    title: str(raw.title), headline: str(raw.headline, 'Opportunity'), kind,
    ...(kind === 'cost' ? { ftesShare: fraction(raw.ftesShare, 0.08), capacityGain: fraction(raw.capacityGain, 0.3) } : { revShare: fraction(raw.revShare, 0.1), revLift: fraction(raw.revLift, 0.03) }),
    investBase: investment(raw.investBase),
    metricLabel: str(raw.metricLabel, kind === 'cost' ? 'capacity freed' : 'revenue uplift'),
    problem: str(raw.problem), signal: str(raw.signal), opportunity: str(raw.opportunity),
    steps: Array.isArray(raw.steps) ? raw.steps.map((step) => str(step)).filter(Boolean).slice(0, 6) : [],
    businessValue: rating(raw.businessValue), speed: rating(raw.speed), feasibility: rating(raw.feasibility),
    discovery: { rationale: str(raw.rationale, 'Generated from the stated business context.'), priorityMatches: [], origin: 'new-opportunity', assumptionNotes: ['Financial assumptions require validation.'] },
  };
}

async function generate(prompt: string, settings: Execution): Promise<string> {
  const provider = settings.provider ?? 'openai';
  const model = settings.modelId || (provider === 'bedrock' ? process.env.BEDROCK_MODEL_ID || '' : provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4.1-mini');
  if (provider === 'bedrock') {
    const region = settings.region || process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION;
    if (!region) throw new Error('AWS region is required for Bedrock.');
    if (!model) throw new Error('Bedrock model ID is required.');
    if (!settings.credential && !process.env.AWS_BEARER_TOKEN_BEDROCK && !(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY)) throw new Error('Bedrock credentials are required.');
    const bedrock = createAmazonBedrock({ region, ...(settings.credential ? { apiKey: settings.credential } : {}) });
    const result = await generateText({ model: bedrock(model), prompt, abortSignal: AbortSignal.timeout(120_000) });
    observeUsage({ model, inputTokens: result.usage.inputTokens, outputTokens: result.usage.outputTokens, totalTokens: result.usage.totalTokens });
    return result.text;
  }
  if (provider === 'gemini') {
    const key = settings.credential || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!key) throw new Error('Set GOOGLE_GENERATIVE_AI_API_KEY or provide a Gemini API key.');
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }),
      signal: AbortSignal.timeout(120_000),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(str(body.error?.message, 'Gemini request failed.'));
    observeUsage({ model, inputTokens: body.usageMetadata?.promptTokenCount, outputTokens: body.usageMetadata?.candidatesTokenCount, totalTokens: body.usageMetadata?.totalTokenCount });
    return body.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }
  const key = settings.credential || (provider === 'azure-openai' ? process.env.AZURE_OPENAI_API_KEY : process.env.OPENAI_API_KEY);
  if (!key) throw new Error(provider === 'azure-openai' ? 'Azure OpenAI API key is required.' : 'OpenAI API key is required.');
  const base = (settings.credential && settings.endpoint) || process.env.AZURE_OPENAI_ENDPOINT || '';
  if (provider === 'azure-openai' && !base) throw new Error('Azure OpenAI endpoint is required.');
  const url = provider === 'azure-openai'
    ? base.replace(/\/$/, '') + '/openai/deployments/' + encodeURIComponent(model) + '/chat/completions?api-version=' + encodeURIComponent(settings.apiVersion || '2024-10-21')
    : 'https://api.openai.com/v1/chat/completions';
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', [provider === 'azure-openai' ? 'api-key' : 'Authorization']: provider === 'azure-openai' ? key : 'Bearer ' + key },
    body: JSON.stringify({ ...(provider === 'openai' ? { model } : {}), messages: [{ role: 'user', content: prompt }], response_format: { type: 'json_object' } }),
    signal: AbortSignal.timeout(120_000),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(str(body.error?.message, 'AI provider request failed.'));
  observeUsage({ model: body.model || model, inputTokens: body.usage?.prompt_tokens, outputTokens: body.usage?.completion_tokens, totalTokens: body.usage?.total_tokens });
  return body.choices?.[0]?.message?.content ?? '';
}

async function handlePost(request: NextRequest) {
  try {
    const body = await request.json() as { advisor?: AdvisorRequest; execution?: Execution; memoryScope?: string } & AdvisorRequest;
    const advisor = body.advisor ?? body;
    if (!advisor?.orgName || !advisor?.industry || !advisor?.assumptions) {
      return NextResponse.json({ success: false, error: 'Organization, industry, and financial assumptions are required.' }, { status: 400 });
    }
    const count = Math.max(3, Math.min(12, Math.round(advisor.desiredUseCaseCount ?? 6)));
    const memoryScope = str(body.memoryScope).slice(0, 100);
    const mem0Key = request.headers.get('x-mem0-api-key') || undefined;
    const mem0ProjectId = request.headers.get('x-mem0-project-id') || undefined;
    const memories = await recallMemory(memoryScope, [advisor.orgName, advisor.industry, advisor.businessContext?.priorityOutcomes].join(' '), mem0Key, mem0ProjectId);
    const prompt = [
      'You are an independent enterprise AI advisor. Return only a JSON object with keys "useCases" (array) and "narrative" (string).',
      'Generate exactly ' + count + ' distinct agentic AI business cases. Never mention consulting companies or consulting products.',
      'Organization: ' + advisor.orgName, 'Industry: ' + advisor.industry, 'Scope: ' + advisor.scope,
      'Context: ' + (advisor.businessContext?.organizationContext || ''),
      'Desired automations: ' + (advisor.businessContext?.desiredAutomations || ''),
      'Priority outcomes: ' + (advisor.businessContext?.priorityOutcomes || ''),
      'Constraints: ' + (advisor.businessContext?.constraints || ''),
      'Financial baseline: ' + JSON.stringify(advisor.assumptions),
      'Relevant prior decisions: ' + memories.map((item) => item.text).join(' | '),
      'Each use case must have dept, valueArea (Productivity, Customer experience, Business growth, Marketing, Security), title, headline, kind (cost or revenue), investBase (year-one dollars), metricLabel, problem, signal, opportunity, steps (array of 3-5), businessValue, speed, feasibility (Low/Medium/High), and rationale.',
      'Cost cases need ftesShare and capacityGain as fractions 0-1. Revenue cases need revShare and revLift as fractions 0-1. Use conservative assumptions. Narrative should explain priorities and uncertainty in 2-4 sentences.',
    ].join('\n');
    const modelProvider = body.execution?.provider || process.env.AI_PROVIDER || 'openai';
    const raw = JSON.parse(await observe('gen_ai.model.generate_portfolio', { 'gen_ai.operation.name': 'chat', 'gen_ai.provider.name': modelProvider, 'gen_ai.request.model': body.execution?.modelId || (modelProvider === 'bedrock' ? process.env.BEDROCK_MODEL_ID : process.env.OPENAI_MODEL_ID) || 'gpt-4.1-mini' }, () => generate(prompt, body.execution ?? {}), { input: prompt, output: (result) => result })) as { useCases?: unknown[]; narrative?: unknown };
    const useCases = (raw.useCases ?? []).map(normalize).filter((item): item is UseCase => item !== null).slice(0, count);
    if (useCases.length < 3) throw new Error('The AI response did not contain enough valid business cases.');
    let rankedCases = useCases;
    let suggestedPlan = useCases.map(() => true);
    let decisionTrace: AdvisorRecommendation['decisionTrace'];
    const decisionConfig = getDecisionModelConfig(request.headers);
    if (decisionConfig.apiKey) {
      try {
        const judgments = await observe('gen_ai.decision.rank_portfolio', { 'gen_ai.operation.name': 'chat', 'gen_ai.provider.name': decisionConfig.provider }, async () => {
          const result = await evaluateAdvisorWithDecisionModel(advisor, useCases, decisionConfig);
          observeUsage({ ...result.usage, model: result.model });
          return result;
        });
        const ranked = applyTypeSafePortfolioRanking(useCases, judgments);
        rankedCases = ranked.useCases;
        suggestedPlan = ranked.suggestedPlan;
        const selectedTitles = new Set(ranked.useCases.filter((_, index) => ranked.suggestedPlan[index]).map((item) => item.title));
        decisionTrace = { provider: judgments.provider || decisionConfig.provider, calls: [{
          stage: 'generated-ranking', provider: judgments.provider || decisionConfig.provider, model: judgments.model,
          usage: judgments.usage, intake: judgments.intake,
          candidates: judgments.candidates.map((item) => ({ title: useCases[item.useCaseIndex]?.title || 'Unknown', priorityAlignment: item.priorityAlignment, constraintCompatibility: item.constraintCompatibility, automationSuitability: item.automationSuitability, confidence: item.confidence, compositeScore: item.compositeScore, selected: selectedTitles.has(useCases[item.useCaseIndex]?.title) })),
        }] };
      } catch { /* Keep the generated order when the decision model is unavailable. */ }
    }
    const data: AdvisorRecommendation = { schemaVersion: '1.0', useCases: rankedCases, suggestedPlan, narrative: str(raw.narrative, 'Review assumptions before investment.'), memoryInsights: memories, decisionTrace };
    await rememberMemory(memoryScope, JSON.stringify({ organization: advisor.orgName, industry: advisor.industry, priorities: advisor.businessContext?.priorityOutcomes, constraints: advisor.businessContext?.constraints, selectedCases: useCases.map((item) => item.title) }), 'advisor', mem0Key, mem0ProjectId);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Generation failed.' }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  return observeRequest(request.headers, 'advisor.recommend', { 'app.route': '/api/advisor/recommend' }, () => handlePost(request));
}
