// SPDX-License-Identifier: Apache-2.0
// /api/advisor/recommend: generates a tailored use case portfolio. Model output is validated and clamped before use.
import { NextRequest, NextResponse } from 'next/server';
import type { AdvisorRecommendation, AdvisorRequest, UseCase, ValueArea, PriorityRating } from '@/types';
import { recallMemory, rememberMemory } from '@/services/advisor-memory';
import { applyTypeSafePortfolioRanking, evaluateAdvisorWithDecisionModel } from '@/services/typesafe-advisor';
import { getDecisionModelConfig } from '@/services/decision-model';
import { observe, observeRequest, observeUsage } from '@/services/observability';
import { generateModelText, modelNameFor, type Execution } from '@/services/generate-text';
import { publicProviderConfig, sharedKeyLimitMessage } from '@/services/provider-config';
import { renderPrompt } from '@/services/prompts';
import { withSavedKeys } from '@/services/saved-keys';
import { currentUserPrompts } from '@/services/saved-prompts';
import { isDemo } from '@/services/demo/context';

export const runtime = 'nodejs';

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

async function handlePost(request: NextRequest) {
  let execution: Execution = {};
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
    const prompt = renderPrompt('use-case-portfolio', await currentUserPrompts(), {
      response_format: 'Return only a JSON object with keys "useCases" (array) and "narrative" (string).',
      use_case_count: String(count),
      use_case_fields: 'Each use case must have dept, valueArea (Productivity, Customer experience, Business growth, Marketing, Security), title, headline, kind (cost or revenue), investBase (year-one dollars), metricLabel, problem, signal, opportunity, steps (array of 3-5), businessValue, speed, feasibility (Low/Medium/High), and rationale.\nCost cases need ftesShare and capacityGain as fractions 0-1. Revenue cases need revShare and revLift as fractions 0-1. Use conservative assumptions. Write signal as what the organization should check in its own data; do not state statistics that are not in the supplied context. Narrative should explain priorities and uncertainty in 2-4 sentences.',
      organization: advisor.orgName, industry: advisor.industry, scope: String(advisor.scope),
      organization_context: advisor.businessContext?.organizationContext || '',
      desired_automations: advisor.businessContext?.desiredAutomations || '',
      priority_outcomes: advisor.businessContext?.priorityOutcomes || '',
      constraints: advisor.businessContext?.constraints || '',
      financial_baseline: JSON.stringify(advisor.assumptions),
      prior_decisions: memories.map((item) => item.text).join(' | '),
    });
    execution = { ...body.execution, provider: body.execution?.provider || publicProviderConfig(process.env).provider };
    const modelProvider = execution.provider!;
    const reply = await observe('gen_ai.model.generate_portfolio', { 'gen_ai.operation.name': 'chat', 'gen_ai.provider.name': modelProvider, 'gen_ai.request.model': modelNameFor(execution) }, () => generateModelText(prompt, execution, { json: true }), { input: prompt, output: (result) => result });
    // Some OpenRouter models fence their JSON even when asked for a JSON object.
    const raw = JSON.parse(reply.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')) as { useCases?: unknown[]; narrative?: unknown };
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
        const ranked = applyTypeSafePortfolioRanking(useCases, judgments, isDemo() ? 5 : undefined);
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
    return NextResponse.json({ success: false, error: sharedKeyLimitMessage(execution.provider, execution.credential, error) || (error instanceof Error ? error.message : 'Generation failed.') }, { status: 502 });
  }
}

async function postRequest(request: NextRequest) {
  return observeRequest(request.headers, 'advisor.recommend', { 'app.route': '/api/advisor/recommend' }, () => handlePost(request));
}

export const POST = withSavedKeys(postRequest);
