// SPDX-License-Identifier: Apache-2.0
// State transitions while a portfolio is generated, succeeds or fails.
import type { AppState, AdvisorRecommendation, UseCase } from '../types';

/* ── Pure Atomic Transition Functions ── */

export function presentRecommendationError(error: string): string {
  const normalized = error.toLowerCase();
  if (normalized.includes('high demand') || normalized.includes('overloaded') || normalized.includes('capacity')) {
    return 'The selected AI model is temporarily busy. Tailored generation was not completed; the reference catalog remains available below.';
  }
  if (normalized.includes('quota') || normalized.includes('rate limit') || normalized.includes('too many requests')) {
    return 'The AI provider has reached its current usage limit. Tailored generation was not completed; the reference catalog remains available below.';
  }
  return `${error} The existing portfolio remains available below.`;
}

export function recommendationStarted(state: AppState): AppState {
  return {
    ...state,
    recommendationStatus: 'generating',
    recommendationError: null,
    portfolioInputSignature: null,
    decisionTrace: null,
    retrievedMemoryInsights: [],
    revealedUseCaseCount: 0, // Reset reveal counter on new generation
  };
}

export function recommendationSucceeded(
  state: AppState,
  recommendation: AdvisorRecommendation,
): AppState {
  return {
    ...state,
    useCases: [...recommendation.useCases], // Deep copy
    planIncluded: [...recommendation.suggestedPlan],
    selectedItemIndex: 0,
    recommendationStatus: 'ready',
    recommendationNarrative: recommendation.narrative,
    retrievedMemoryInsights: [...(recommendation.memoryInsights ?? [])],
    decisionTrace: recommendation.decisionTrace ?? null,
    recommendationError: null,
  };
}

export function recommendationFailed(state: AppState, error: string): AppState {
  return {
    ...state,
    recommendationStatus: 'error',
    recommendationError: presentRecommendationError(error),
  };
}

export function applyReferenceFallback(state: AppState, referenceCases: UseCase[]): AppState {
  return {
    ...state,
    useCases: [...referenceCases], // Deep copy
    planIncluded: referenceCases.map(() => true),
    selectedItemIndex: 0,
    recommendationStatus: 'fallback',
    recommendationNarrative: '',
    retrievedMemoryInsights: [],
    decisionTrace: null,
    recommendationError: null,
    portfolioInputSignature: null,
  };
}
