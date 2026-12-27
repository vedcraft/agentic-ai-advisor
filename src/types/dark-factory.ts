// SPDX-License-Identifier: Apache-2.0
// Software factory types.
import type { RetrievedMemoryInsight } from './index';

export type FactoryAutonomyLevel = 'L3' | 'L4' | 'L5';
export type FactoryJourneyStep = 1 | 2 | 3 | 4 | 5 | 6;
export type FactoryPersistenceStatus = 'loading' | 'saved' | 'saving' | 'unavailable' | 'error';
export type FactoryJevStatus = 'idle' | 'evaluating' | 'ready' | 'error';

export interface FactoryCharterAssessment {
  recommendedAutonomy: FactoryAutonomyLevel;
  autonomyConfidence: number;
  charterClarity: number;
  charterClarityConfidence: number;
  pilotReadiness: number;
  pilotReadinessConfidence: number;
  missingEvidence: {
    accountableSponsor: number;
    measurableOutcome: number;
    explicitConstraints: number;
  };
  actions: string[];
  model: string;
}

export interface FactoryPilotCandidate {
  id: string;
  title: string;
  workType: string;
  repository: string;
  verifiability: number;
  reproducibility: number;
  blastRadius: number;
  selected: boolean;
}

export interface FactoryUseCaseContext {
  title: string;
  department: string;
  problem: string;
  opportunity: string;
  steps: string[];
}

export interface DarkFactorySnapshot {
  currentStep: FactoryJourneyStep;
  organizationName: string;
  outcome: string;
  sponsor: string;
  scope: string;
  autonomy: FactoryAutonomyLevel;
  constraints: string[];
  successMeasure: string;
  buildPlan: string;
  plannedFiles: string;
  proofTests: string;
  buildGuardrails: string[];
  selectedUseCase: FactoryUseCaseContext | null;
  charterAssessment: FactoryCharterAssessment | null;
  memoryInsights: RetrievedMemoryInsight[];
  pilotCandidates: FactoryPilotCandidate[];
}
