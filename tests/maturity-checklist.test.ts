// SPDX-License-Identifier: Apache-2.0
// Tests for the rule that turns checklist answers into a maturity level.
import assert from 'node:assert/strict';
import test from 'node:test';
import { MATURITY_CHECKLISTS } from '../src/data/maturity-checklist.ts';
import { checklistItems, checklistLevel, missingForNextLevel, withAnswer } from '../src/services/maturity-checklist.ts';

const layers = Object.keys(MATURITY_CHECKLISTS);
const upTo = (layer: string, level: number) => checklistItems(layer).filter((item) => item.level <= level).map((item) => item.id);

test('every one of the 11 layers has statements for levels 1 to 4', () => {
  assert.deepEqual([...layers].sort(), Array.from({ length: 11 }, (_, index) => String(index + 1).padStart(2, '0')));
  for (const layer of layers) assert.deepEqual([...new Set(checklistItems(layer).map((item) => item.level))], [1, 2, 3, 4]);
});

test('a level is reached when it and all lower levels are ticked', () => {
  for (const layer of layers) for (const level of [0, 1, 2, 3, 4]) assert.equal(checklistLevel(layer, upTo(layer, level)), level);
});

test('ticks above a gap do not raise the level', () => {
  const all = upTo('01', 4);
  assert.equal(checklistLevel('01', all.filter((id) => id !== '2.1')), 1);
  assert.equal(checklistLevel('01', all.filter((id) => id !== '1.1')), 0);
});

test('lists only the unticked statements of the next level', () => {
  assert.deepEqual(missingForNextLevel('01', ['1.1', '2.2', '3.1']).map((item) => item.id), ['2.1']);
  assert.deepEqual(missingForNextLevel('01', upTo('01', 4)), []);
});

test('changing one answer keeps the others', () => {
  assert.deepEqual(withAnswer(['1.1', '2.1'], '2.2', true), ['1.1', '2.1', '2.2']);
  assert.deepEqual(withAnswer(['1.1', '2.1'], '1.1', false), ['2.1']);
  assert.deepEqual(withAnswer(['1.1'], '1.1', true), ['1.1']);
});
