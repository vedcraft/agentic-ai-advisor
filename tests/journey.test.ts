// SPDX-License-Identifier: Apache-2.0
// Tests for the journey step definitions.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JOURNEY_STEPS,
  decodeJourneyPersistence,
  encodeJourneyPersistence,
  journeyStepToTab,
  nextJourneyStep,
  previousJourneyStep,
} from '../src/services/journey.ts';

test('maps six journey steps to intake and advisor tabs', () => {
  assert.equal(JOURNEY_STEPS.length, 6);
  assert.equal(journeyStepToTab(1), null);
  assert.deepEqual([2, 3, 4, 5, 6].map((step) => journeyStepToTab(step as 2 | 3 | 4 | 5 | 6)), ['case', 'assess', 'adr', 'stack', 'summary']);
});

test('clamps journey navigation at both boundaries', () => {
  assert.equal(nextJourneyStep(6), 6);
  assert.equal(previousJourneyStep(1), 1);
});

test('encodes only completion and rejects malformed persistence', () => {
  assert.equal(encodeJourneyPersistence({ completed: true }), '{"completed":true}');
  assert.deepEqual(decodeJourneyPersistence('{"completed":false,"extra":"ignored"}'), { completed: false });
  assert.equal(decodeJourneyPersistence('{"completed":"yes"}'), null);
  assert.equal(decodeJourneyPersistence('not json'), null);
});

test('every step includes a planned agent handoff', () => {
  for (const step of JOURNEY_STEPS) {
    assert.equal(step.agent.status, 'planned');
    assert.ok(step.agent.title && step.agent.purpose);
    assert.ok(step.agent.inputs.length > 0 && step.agent.outputs.length > 0);
  }
});
