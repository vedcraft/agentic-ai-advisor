// SPDX-License-Identifier: Apache-2.0
// Tests for assistant form-fill validation.
import assert from 'node:assert/strict';
import test from 'node:test';
import { planChanges, toggleTo, type ScreenField } from '../src/services/screen-fields.ts';

const stored: Record<string, unknown> = {};
const field = (id: string, extra: Partial<ScreenField>): ScreenField => ({ id, label: id, value: '', set: (value: unknown) => { stored[id] = value; }, ...extra });
const fields = [
  field('ftes', { value: 200, min: 20, max: 5000 }),
  field('autonomy', { value: 'L4', options: ['L3', 'L4'] }),
  field('limits', { value: [], options: ['Cost ceiling'], multiple: true }),
];

test('applies valid values and refuses the rest', () => {
  const plan = planChanges(fields, [
    { field: 'ftes', value: '1,200' }, { field: 'autonomy', value: 'l3' }, { field: 'limits', value: 'cost ceiling' },
    { field: 'ftes', value: '9' }, { field: 'autonomy', value: 'L9' }, { field: 'limits', value: 'Other' }, { field: 'apiKey', value: 'x' }, { field: 'ftes' },
  ]);
  assert.equal(plan.length, 7);
  assert.equal(plan.filter((item) => 'error' in item).length, 4);
  for (const item of plan) if ('apply' in item) item.apply();
  assert.deepEqual(stored, { ftes: 1200, autonomy: 'L3', limits: ['Cost ceiling'] });
});

test('toggles only the differences', () => {
  const toggled: string[] = [];
  toggleTo(['a', 'b'], ['b', 'c'], (item) => toggled.push(item));
  assert.deepEqual(toggled, ['a', 'c']);
});
