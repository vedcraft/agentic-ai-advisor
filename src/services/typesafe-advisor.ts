// SPDX-License-Identifier: Apache-2.0
// Uses the decision model to judge intake and candidate use cases.
import { choice, noul, score, TypeSafeClient, type Questions } from '@typesafe-ai/sdk';
import type { AdvisorRequest, UseCase } from '../types';
import type { DecisionModelConfig, DecisionModelId } from './decision-model';

export type PrimaryObjective = 'cost' | 'growth' | 'experience' | 'risk' | 'capacity' | 'unspecified';

export interface IntakeJudgments {
  primaryObjective: PrimaryObjective;
  primaryObjectiveConfidence: number;
  constraints: {
    regulatorySensitivity: number;
    dataResidency: number;
    singleCloud: number;
    humanApproval: number;
    sensitiveIp: number;
  };
}

export interface CandidateJudgment {
  useCaseIndex: number;
  priorityAlignment: number;
  constraintCompatibility: number;
  automationSuitability: number;
  confidence: number;
  compositeScore: number;
}

export interface AdvisorJudgments {
  intake: IntakeJudgments;
  candidates: CandidateJudgment[];
  /** Optional for compatibility with existing injected evaluators and tests. */
  provider?: DecisionModelId;
  model: string;
  usage: { inputTokens: number; outputTokens: number; totalTokens?: number; costUsd?: number; latencyMs?: number };
}

export type TypeSafeEvaluator = (
  advisor: AdvisorRequest,
  useCases: UseCase[],
) => Promise<AdvisorJudgments>;

const SCORE_LEVELS = [
  'No meaningful fit; the evidence points against this use case.',
  'Weak fit; only a small or indirect connection is present.',
  'Mixed or uncertain fit; some relevant evidence exists with important gaps.',
  'Strong fit; the use case is well supported by the supplied context.',
  'Exceptional fit; it directly addresses explicit priorities with few material reservations.',
] as const;

function candidateKey(index: number, dimension: string): string {
  return `candidate_${index}_${dimension}`;
}

function normalizedScore(value: number): number {
  return Math.max(0, Math.min(1, value / (SCORE_LEVELS.length - 1)));
}

export function buildTypeSafeQuestions(useCases: UseCase[]): Questions {
  const questions: Questions = {
    primary_objective: choice(
      'Select the single primary business objective expressed by `businessContext`. Choose unspecified when the text provides no meaningful signal.',
      {
        cost: 'Reduce operating cost, protect margin, or improve efficiency.',
        growth: 'Increase revenue, conversion, retention, or market growth.',
        experience: 'Improve customer or employee experience and service quality.',
        risk: 'Reduce security, compliance, audit, or operational risk.',
        capacity: 'Free people for higher-value work or increase throughput without equivalent hiring.',
        unspecified: 'No primary objective can be supported from the supplied text.',
      },
    ),
    regulatory_sensitivity: noul('Do `businessContext.constraints` or the industry indicate material regulatory or audit sensitivity?'),
    data_residency: noul('Does `businessContext.constraints` require or strongly imply data residency or locality controls?'),
    single_cloud: noul('Does `businessContext.constraints` require or strongly prefer a single cloud or named platform?'),
    human_approval: noul('Does `businessContext.constraints` require or strongly imply human approval before consequential actions?'),
    sensitive_ip: noul('Do the desired workflows or constraints involve sensitive institutional knowledge or intellectual property?'),
  };

  for (let index = 0; index < useCases.length; index += 1) {
    questions[candidateKey(index, 'alignment')] = score(
      `Rate how directly \`candidates[${index}]\` advances the explicit desired automations and priority outcomes in \`businessContext\`.`,
      SCORE_LEVELS,
    );
    questions[candidateKey(index, 'constraints')] = score(
      `Rate how compatible \`candidates[${index}]\` is with the constraints in \`businessContext.constraints\`. Treat an absent constraint as neutral rather than exceptional.`,
      SCORE_LEVELS,
    );
    questions[candidateKey(index, 'suitability')] = score(
      `Rate whether \`candidates[${index}]\` is a suitable governed agentic-AI workflow for this organization, considering repeatability, available signals, bounded actions, and useful human escalation.`,
      SCORE_LEVELS,
    );
  }

  return questions;
}

function candidateState(useCase: UseCase) {
  return {
    title: useCase.title,
    department: useCase.dept,
    valueArea: useCase.valueArea,
    kind: useCase.kind,
    problem: useCase.problem,
    signal: useCase.signal,
    opportunity: useCase.opportunity,
    steps: useCase.steps,
  };
}

export async function evaluateAdvisorWithTypeSafe(
  advisor: AdvisorRequest,
  useCases: UseCase[],
  client = new TypeSafeClient({ logLevel: 'warn' }),
  provider: DecisionModelId = 'jev',
): Promise<AdvisorJudgments> {
  const startedAt = performance.now();
  const response = await client.systemOne({
    state: {
      organization: {
        name: advisor.orgName,
        industry: advisor.industry,
        scope: advisor.scope,
      },
      businessContext: advisor.businessContext,
      candidates: useCases.map(candidateState),
    },
    questions: buildTypeSafeQuestions(useCases),
  });

  const objective = response.answers.primary_objective;
  if (objective.type !== 'choice') throw new Error('TypeSafe omitted the primary objective judgment');

  const probability = (key: string): number => {
    const answer = response.answers[key];
    if (!answer || answer.type !== 'noul') throw new Error(`TypeSafe omitted judgment ${key}`);
    return answer.noul;
  };

  const candidates = useCases.map((_, useCaseIndex) => {
    const read = (dimension: string) => {
      const answer = response.answers[candidateKey(useCaseIndex, dimension)];
      if (!answer || answer.type !== 'score') {
        throw new Error(`TypeSafe omitted ${dimension} for candidate ${useCaseIndex}`);
      }
      return answer;
    };
    const alignment = read('alignment');
    const constraints = read('constraints');
    const suitability = read('suitability');
    const priorityAlignment = normalizedScore(alignment.score);
    const constraintCompatibility = normalizedScore(constraints.score);
    const automationSuitability = normalizedScore(suitability.score);

    return {
      useCaseIndex,
      priorityAlignment,
      constraintCompatibility,
      automationSuitability,
      confidence: Math.min(alignment.confidence, constraints.confidence, suitability.confidence),
      compositeScore:
        priorityAlignment * 0.5 +
        constraintCompatibility * 0.25 +
        automationSuitability * 0.25,
    };
  });

  return {
    intake: {
      primaryObjective: objective.choice as PrimaryObjective,
      primaryObjectiveConfidence: objective.confidence,
      constraints: {
        regulatorySensitivity: probability('regulatory_sensitivity'),
        dataResidency: probability('data_residency'),
        singleCloud: probability('single_cloud'),
        humanApproval: probability('human_approval'),
        sensitiveIp: probability('sensitive_ip'),
      },
    },
    candidates,
    provider,
    model: response.model,
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      // Neither provider is assigned a hard-coded rate: cost is shown only
      // when the decision endpoint reports it in the usage payload.
      costUsd: readReportedCost(response.usage),
      latencyMs: Math.round(performance.now() - startedAt),
    },
  };
}

export function readReportedCost(usage: unknown): number | undefined {
  if (!usage || typeof usage !== 'object') return undefined;
  const candidate = (usage as Record<string, unknown>).cost_usd ?? (usage as Record<string, unknown>).costUsd ?? (usage as Record<string, unknown>).cost;
  return typeof candidate === 'number' && Number.isFinite(candidate) ? candidate : undefined;
}

export async function evaluateAdvisorWithDecisionModel(advisor: AdvisorRequest, useCases: UseCase[], config: DecisionModelConfig): Promise<AdvisorJudgments> {
  // Keep the server-only transport out of shared question/score test imports.
  const { createDecisionModel } = await import('./decision-model');
  return evaluateAdvisorWithTypeSafe(advisor, useCases, createDecisionModel(config) as unknown as TypeSafeClient, config.provider);
}

export function rankUseCases(useCases: UseCase[], judgments: AdvisorJudgments): UseCase[] {
  return judgments.candidates
    .map((judgment) => ({ judgment, useCase: useCases[judgment.useCaseIndex] }))
    .filter((entry): entry is { judgment: CandidateJudgment; useCase: UseCase } => Boolean(entry.useCase))
    .sort((left, right) =>
      right.judgment.compositeScore - left.judgment.compositeScore ||
      left.judgment.useCaseIndex - right.judgment.useCaseIndex,
    )
    .map((entry) => entry.useCase);
}

export function applyTypeSafePortfolioRanking(
  useCases: UseCase[],
  judgments: AdvisorJudgments,
  selectedCount = Math.min(4, useCases.length),
): { useCases: UseCase[]; suggestedPlan: boolean[] } {
  const ranked = judgments.candidates
    .filter((judgment) => useCases[judgment.useCaseIndex])
    .sort((left, right) => right.compositeScore - left.compositeScore || left.useCaseIndex - right.useCaseIndex);
  const targetCount = Math.max(3, selectedCount);
  // Low-confidence semantic judgments remain visible but do not displace a
  // confident recommendation. If fewer than three survive, preserve the
  // deterministic top-ranked fallback required by the portfolio contract.
  const trusted = ranked.filter((item) => item.confidence >= 0.65);
  const selected = new Set((trusted.length >= 3 ? trusted : ranked).slice(0, targetCount).map((item) => item.useCaseIndex));

  return {
    useCases: ranked.map((item) => useCases[item.useCaseIndex]),
    suggestedPlan: ranked.map((item) => selected.has(item.useCaseIndex)),
  };
}

export function formatJudgmentsForPrompt(judgments: AdvisorJudgments): string {
  const activeConstraints = Object.entries(judgments.intake.constraints)
    .filter(([, probability]) => probability >= 0.7)
    .map(([name, probability]) => `${name} (${Math.round(probability * 100)}%)`);

  return [
    `Primary objective: ${judgments.intake.primaryObjective} (confidence ${Math.round(judgments.intake.primaryObjectiveConfidence * 100)}%)`,
    `Material constraint signals: ${activeConstraints.length > 0 ? activeConstraints.join(', ') : 'none above threshold'}`,
    'Treat these as advisory semantic signals. The original intake remains authoritative.',
  ].join('\n');
}
