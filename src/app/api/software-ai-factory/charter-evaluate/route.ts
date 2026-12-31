// SPDX-License-Identifier: Apache-2.0
// /api/software-ai-factory/charter-evaluate: assesses a factory charter, falling back to a fixed checklist without a decision model.
import { NextRequest, NextResponse } from 'next/server';
import type { DarkFactorySnapshot, FactoryCharterAssessment } from '@/types/dark-factory';
import { evaluateDarkFactoryCharter } from '@/services/typesafe-dark-factory';
import { getDecisionModelConfig } from '@/services/decision-model';
import { observeRequest } from '@/services/observability';
import { withSavedKeys } from '@/services/saved-keys';

async function handlePost(request: NextRequest) {
  const body = await request.json().catch(() => null) as { snapshot?: DarkFactorySnapshot } | null;
  const snapshot = body?.snapshot;
  if (!snapshot) return NextResponse.json({ error: 'A charter is required.' }, { status: 400 });
  const decision = getDecisionModelConfig(request.headers);
  if (decision.apiKey) {
    try {
      const result = await evaluateDarkFactoryCharter(snapshot, decision);
      return NextResponse.json({ assessment: result.assessment, trace: result.trace });
    } catch { /* Preserve a usable checklist when the decision service is unavailable. */ }
  }
  const outcome = snapshot.outcome?.trim() ?? '';
  const sponsor = snapshot.sponsor?.trim() ?? '';
  const measure = snapshot.successMeasure?.trim() ?? '';
  const constraints = snapshot.constraints ?? [];
  const actions = [
    !sponsor && 'Name an accountable sponsor.',
    !measure && 'Define a measurable outcome and review date.',
    !constraints.length && 'Add explicit operating constraints.',
    outcome.length < 30 && 'Describe the business outcome in more detail.',
  ].filter((item): item is string => Boolean(item));
  const clarity = [outcome.length >= 30, Boolean(sponsor), Boolean(measure), constraints.length > 0].filter(Boolean).length / 4;
  const assessment: FactoryCharterAssessment = {
    recommendedAutonomy: clarity >= 0.75 && constraints.includes('Human release approval') ? 'L4' : 'L3',
    autonomyConfidence: 0.75,
    charterClarity: clarity,
    charterClarityConfidence: 0.9,
    pilotReadiness: Math.max(0, clarity - (snapshot.pilotCandidates?.some((pilot) => pilot.selected) ? 0 : 0.2)),
    pilotReadinessConfidence: 0.85,
    missingEvidence: { accountableSponsor: sponsor ? 0 : 1, measurableOutcome: measure ? 0 : 1, explicitConstraints: constraints.length ? 0 : 1 },
    actions: actions.length ? actions : ['Confirm baseline evidence and named approval before the pilot starts.'],
    model: 'Deterministic charter checklist',
  };
  return NextResponse.json({ assessment });
}
async function postRequest(request: NextRequest) { return observeRequest(request.headers, 'factory.charter_evaluate', { 'app.route': '/api/software-ai-factory/charter-evaluate' }, () => handlePost(request)); }

export const POST = withSavedKeys(postRequest);
