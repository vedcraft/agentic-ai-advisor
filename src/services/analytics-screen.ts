// SPDX-License-Identifier: Apache-2.0
// Names the screen on show for analytics, using fixed identifiers only.
import type { AppPhase, JourneyMode, JourneyStep, TabId } from '@/types';

/** Name of the workspace screen on show. Only fixed identifiers: nothing the user typed. */
export function workspaceScreen(state: { journeyMode: JourneyMode; journeyStep: JourneyStep; phase: AppPhase; activeTab: TabId }): string {
  if (state.journeyMode === 'guided') return `journey/step-${state.journeyStep}`;
  return state.phase === 'intake' ? 'inputs' : `tab/${state.activeTab}`;
}
