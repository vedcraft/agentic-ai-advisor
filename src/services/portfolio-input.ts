// SPDX-License-Identifier: Apache-2.0
// Fingerprint of the inputs that shape a portfolio. Nothing in the app imports it at present.
import type { AppState } from '@/types';

/**
 * A stable, non-secret representation of the inputs that shape a generated
 * portfolio. It is persisted with the workspace so we can distinguish a saved
 * result from one that is stale after the user changes its parameters.
 */
export function portfolioInputSignature(state: Pick<AppState,
  'orgName' | 'industry' | 'scope' | 'currency' | 'assumptions' |
  'organizationContext' | 'automateText' | 'goalsText' | 'constraintText' | 'desiredUseCaseCount'
>): string {
  return JSON.stringify({
    orgName: state.orgName.trim(),
    industry: state.industry,
    scope: state.scope,
    currency: state.currency,
    assumptions: state.assumptions,
    desiredUseCaseCount: state.desiredUseCaseCount ?? 6,
    businessContext: {
      organizationContext: state.organizationContext,
      desiredAutomations: state.automateText,
      priorityOutcomes: state.goalsText,
      constraints: state.constraintText,
    },
  });
}
