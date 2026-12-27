// SPDX-License-Identifier: Apache-2.0
// Uses the decision model to assess a factory charter.
import 'server-only';

import { choice, noul, score, type Questions, type SystemOneResult } from '@typesafe-ai/sdk';
import type { DarkFactorySnapshot, FactoryAutonomyLevel, FactoryCharterAssessment } from '@/types/dark-factory';
import { observe, observeUsage } from './observability';
import { createDecisionModel, type DecisionModelConfig } from './decision-model';

const READINESS_LEVELS = [
  'Not ready; the charter lacks the basic information needed to proceed safely.',
  'Early; material ambiguity or ownership gaps prevent a responsible pilot.',
  'Developing; the direction is usable but important evidence or controls remain open.',
  'Ready for a bounded pilot; outcome, ownership, constraints, and proof are mostly clear.',
  'Strongly ready; the charter is specific, measurable, governed, and suitable for pilot selection.',
] as const;

function normalizedScore(value: number) {
  return Math.max(0, Math.min(1, value / (READINESS_LEVELS.length - 1)));
}

export async function evaluateDarkFactoryCharter(
  snapshot: DarkFactorySnapshot,
  config: DecisionModelConfig,
): Promise<{ assessment: FactoryCharterAssessment; trace: { request: unknown; response: unknown } }> {
  const state = {
    charter: {
      organization: snapshot.organizationName,
      outcome: snapshot.outcome,
      accountableSponsor: snapshot.sponsor,
      scope: snapshot.scope,
      requestedAutonomy: snapshot.autonomy,
      constraints: snapshot.constraints,
      successMeasure: snapshot.successMeasure,
    },
    policy: {
      level3: 'Agents complete bounded tasks while humans review every change.',
      level4: 'Versioned specs produce asynchronous tested changes with independent evidence and human-governed promotion.',
      level5: 'Selected work may promote through policy only after repository-specific and risk-tier-specific proof.',
      defaultPosture: 'Level 4 is the enterprise default; Level 5 must be earned with evidence.',
    },
  };
  const questions: Questions = {
    recommended_autonomy: choice(
      'Choose the highest responsible initial autonomy level for `charter` under `policy`. Prefer L4 unless the evidence clearly supports another level.',
      {
        L3: 'Delegate bounded tasks with human review of every change.',
        L4: 'Supervise asynchronous tested changes with independent evidence and human-governed promotion.',
        L5: 'Permit policy-based promotion for proven repositories and risk tiers.',
      },
    ),
    charter_clarity: score('Rate how clearly `charter` defines a concrete business mandate, accountable ownership, scope, constraints, and success measure.', READINESS_LEVELS),
    pilot_readiness: score('Rate whether `charter` is ready to guide selection of two bounded pilot repositories without inventing missing requirements.', READINESS_LEVELS),
    missing_sponsor: noul('Is `charter.accountableSponsor` materially missing, vague, or non-accountable?'),
    missing_measure: noul('Is `charter.successMeasure` materially missing or not measurable enough to support a scale/no-scale decision?'),
    missing_constraints: noul('Are `charter.constraints` materially insufficient for responsible pilot selection?'),
  };
  const response = await observe(`gen_ai.decision.${config.provider}`, { 'gen_ai.operation.name': 'chat', 'gen_ai.provider.name': config.provider, 'gen_ai.request.model': config.model || config.deployment || config.provider }, async () => {
    const result = await createDecisionModel(config).systemOne({ state, questions }) as unknown as SystemOneResult<Questions>;
    observeUsage({ model: result.model, inputTokens: result.usage?.input_tokens, outputTokens: result.usage?.output_tokens });
    return result;
  });
  const autonomy = response.answers.recommended_autonomy;
  const clarity = response.answers.charter_clarity;
  const readiness = response.answers.pilot_readiness;
  const sponsor = response.answers.missing_sponsor;
  const measure = response.answers.missing_measure;
  const constraints = response.answers.missing_constraints;
  if (autonomy?.type !== 'choice' || clarity?.type !== 'score' || readiness?.type !== 'score' || sponsor?.type !== 'noul' || measure?.type !== 'noul' || constraints?.type !== 'noul') {
    throw new Error('The decision model returned an incomplete charter assessment');
  }
  const missingEvidence = { accountableSponsor: sponsor.noul, measurableOutcome: measure.noul, explicitConstraints: constraints.noul };
  const actions = [
    ...(missingEvidence.accountableSponsor >= 0.55 ? ['Name one accountable executive sponsor and one operational factory owner.'] : []),
    ...(missingEvidence.measurableOutcome >= 0.55 ? ['Define a measurable 90-day threshold for quality, lead time, and human effort.'] : []),
    ...(missingEvidence.explicitConstraints >= 0.55 ? ['Confirm data, network, provider, release, and regulatory constraints before selecting pilots.'] : []),
    ...(normalizedScore(readiness.score) >= 0.7 ? ['Proceed to pilot selection and validate repository evidence.'] : []),
  ];
  return {
    assessment: {
      recommendedAutonomy: autonomy.choice as FactoryAutonomyLevel,
      autonomyConfidence: autonomy.confidence,
      charterClarity: normalizedScore(clarity.score),
      charterClarityConfidence: clarity.confidence,
      pilotReadiness: normalizedScore(readiness.score),
      pilotReadinessConfidence: readiness.confidence,
      missingEvidence,
      actions,
      model: response.model,
    },
    trace: { request: { state, questions }, response: response.answers },
  };
}
