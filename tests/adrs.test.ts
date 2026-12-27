// SPDX-License-Identifier: Apache-2.0
// Tests for ADR table rows.
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildADRDecisionRows } from '../src/services/adrs.ts';

test('builds one decision row for every ADR with selected option and status', () => {
  const rows = buildADRDecisionRows([
    {
      num: '01',
      title: 'Model sovereignty',
      domain: 'Models',
      impact: 'High',
      options: [
        { name: 'Cloud', effort: 'Low' },
        { name: 'Sovereign', effort: 'High' },
      ],
    },
    {
      num: '02',
      title: 'Governance',
      domain: 'Security',
      impact: 'Medium',
      options: [{ name: 'Advisor-only', effort: 'Low' }],
    },
  ], [1, -1]);

  assert.deepEqual(rows, [
    {
      num: '01',
      title: 'Model sovereignty',
      domain: 'Models',
      impact: 'High',
      choiceName: 'Sovereign',
      effort: 'High',
      status: 'Decided',
      optionIndex: 1,
    },
    {
      num: '02',
      title: 'Governance',
      domain: 'Security',
      impact: 'Medium',
      choiceName: 'Not selected',
      effort: null,
      status: 'Open',
      optionIndex: -1,
    },
  ]);
});

test('keeps an invalid choice safe for table rendering', () => {
  const [row] = buildADRDecisionRows([
    {
      num: '03',
      title: 'Data boundary',
      domain: 'Data',
      impact: 'Low',
      options: [],
    },
  ], [99]);

  assert.equal(row.status, 'Open');
  assert.equal(row.choiceName, 'Not selected');
  assert.equal(row.effort, null);
});
