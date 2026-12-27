// SPDX-License-Identifier: Apache-2.0
// Tests for guided journey transitions.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceJourneyState,
  backJourneyState,
  finishJourneyState,
  setJourneyStepState,
} from '../src/services/journey-state.ts';
import type { JourneyNavigationState } from '../src/services/journey-state.ts';

const base: JourneyNavigationState = {
  journeyMode: 'guided', journeyStep: 1, journeyVisited: [], journeyCompleted: false,
  phase: 'intake', activeTab: 'case',
};

test('advance marks current step and moves to the next surface', () => {
  const next = advanceJourneyState(base);
  assert.deepEqual(next.journeyVisited, [1]);
  assert.equal(next.journeyStep, 2);
  assert.equal(next.phase, 'advisor');
  assert.equal(next.activeTab, 'case');
});

test('selecting a visited step is idempotent', () => {
  const state = { ...base, journeyVisited: [2 as const] };
  const selected = setJourneyStepState(state, 2);
  assert.deepEqual(selected.journeyVisited, [2]);
  assert.equal(selected.activeTab, 'case');
});

test('back never moves before step one and finish enters completed workspace', () => {
  assert.equal(backJourneyState(base).journeyStep, 1);
  const finished = finishJourneyState({ ...base, journeyStep: 6 });
  assert.equal(finished.journeyMode, 'workspace');
  assert.equal(finished.journeyCompleted, true);
  assert.equal(finished.activeTab, 'summary');
  assert.deepEqual(finished.journeyVisited, [6]);
});
