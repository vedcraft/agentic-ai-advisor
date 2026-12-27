// SPDX-License-Identifier: Apache-2.0
// Pure state transitions of the guided journey.
import type { AppPhase, JourneyMode, JourneyStep, TabId } from '@/types';
// @ts-expect-error Node's native TypeScript runner requires explicit .ts extensions.
import { journeyStepToTab, nextJourneyStep, previousJourneyStep } from './journey.ts';

export interface JourneyNavigationState { journeyMode: JourneyMode; journeyStep: JourneyStep; journeyVisited: JourneyStep[]; journeyCompleted: boolean; phase: AppPhase; activeTab: TabId }
function withStep<T extends JourneyNavigationState>(state: T, step: JourneyStep): T {
  const tab = journeyStepToTab(step);
  return { ...state, journeyStep: step, phase: tab === null ? 'intake' : 'advisor', ...(tab === null ? {} : { activeTab: tab }) } as T;
}
function markVisited<T extends JourneyNavigationState>(state: T, step: JourneyStep): T {
  return state.journeyVisited.includes(step) ? state : { ...state, journeyVisited: [...state.journeyVisited, step] };
}
export function setJourneyStepState<T extends JourneyNavigationState>(state: T, step: JourneyStep): T { return withStep(markVisited(state, step), step); }
export function advanceJourneyState<T extends JourneyNavigationState>(state: T): T {
  const current = markVisited(state, state.journeyStep);
  return state.journeyStep === 6 ? finishJourneyState(current) : withStep(current, nextJourneyStep(state.journeyStep));
}
export function backJourneyState<T extends JourneyNavigationState>(state: T): T { return withStep(state, previousJourneyStep(state.journeyStep)); }
export function startJourneyState<T extends JourneyNavigationState>(state: T): T { return withStep({ ...state, journeyMode: 'guided', journeyCompleted: false, journeyVisited: [] }, 1); }
export function exitJourneyState<T extends JourneyNavigationState>(state: T): T { return { ...state, journeyMode: 'workspace', phase: 'advisor' }; }
export function finishJourneyState<T extends JourneyNavigationState>(state: T): T { return { ...withStep(markVisited(state, 6), 6), journeyMode: 'workspace', journeyCompleted: true, phase: 'advisor', activeTab: 'summary' } as T; }
