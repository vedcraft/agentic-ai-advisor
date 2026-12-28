// SPDX-License-Identifier: Apache-2.0
// Tests that no prompt edit or placeholder value can break the app.
import assert from 'node:assert/strict';
import test from 'node:test';
import { REGISTRY_PROMPTS } from '../src/data/prompt-registry.ts';
import { boundedHistory } from '../src/services/chat-budget.ts';
import { addedLength, MAX_PROMPT_LENGTH, PROMPT_IDS, PROMPT_SLOTS, placeholdersOf, promptChanges, promptProblems, readPromptOverrides, renderPrompt } from '../src/services/prompts.ts';

const values = { safety_rules: 'SAFE', workspace_context: 'WORKSPACE', retrieved_context: '' };
const render = (overrides: unknown, extra = {}) => renderPrompt('portfolio-analyst', overrides, { ...values, ...extra });
const good = 'Edited. {{safety_rules}} {{ workspace_context }}{{retrieved_context}}';

test('every default and registry template is valid and fills completely', () => {
  for (const id of PROMPT_IDS) assert.deepEqual(promptProblems(id, PROMPT_SLOTS[id].template), [], id);
  for (const item of REGISTRY_PROMPTS) {
    if (!item.slot) {
      for (const name of item.variables ?? []) assert.ok(item.template.includes(name), item.code);
      continue;
    }
    assert.deepEqual(promptProblems(item.slot, item.template), [], item.code);
    const filled = Object.fromEntries(placeholdersOf(item.slot).map(([name]) => [name, `<${name}>`]));
    assert.doesNotMatch(renderPrompt(item.slot, { [item.slot]: item.template }, filled as never), /\{\{|undefined/);
  }
});

test('values are inserted as plain text', () => {
  const hostile = '$& $1 {{safety_rules}} {{unknown}}';
  assert.equal(render({ 'portfolio-analyst': good }, { workspace_context: hostile }), `Edited. SAFE ${hostile}`);
});

test('templates that would break the app are reported and replaced by the default', () => {
  const broken = {
    blank: '  ', unknown: good + '{{typo}}', inherited: good + '{{constructor}}', missing: good.replace('{{safety_rules}}', ''),
    repeated: good + '{{safety_rules}}', unclosed: good + '{{workspace', punctuation: good + '{{org-name}}', long: good + 'x'.repeat(MAX_PROMPT_LENGTH),
  };
  const original = console.warn;
  console.warn = () => {};
  try {
    for (const [name, template] of Object.entries(broken)) {
      assert.ok(promptProblems('portfolio-analyst', template).length, name);
      assert.equal(render({ 'portfolio-analyst': template }), render(undefined), name);
    }
  } finally { console.warn = original; }
  assert.deepEqual(promptProblems('portfolio-analyst', good + ' {"a":{"b":1}}'), []);
});

test('unusable stored or posted overrides are dropped', () => {
  for (const value of [null, 'text', [], { nope: 'x' }, { 'advisor-chat': 4 }, { 'advisor-chat': PROMPT_SLOTS['advisor-chat'].template }]) assert.deepEqual(readPromptOverrides(value), {});
});

test('only changed prompts are sent, and a reset is sent as null', () => {
  assert.deepEqual(promptChanges({ 'advisor-chat': 'a', 'factory-pod': 'b' }, { 'advisor-chat': 'a', 'portfolio-analyst': 'c' }), { 'portfolio-analyst': 'c', 'factory-pod': null });
});

test('a long edit takes its extra length from a tight history', () => {
  const extra = addedLength('portfolio-analyst', { 'portfolio-analyst': good + ' '.repeat(3000) });
  assert.ok(extra > 2000);
  assert.equal(addedLength('portfolio-analyst', { 'portfolio-analyst': 'broken' }), 0);
  const history = Array.from({ length: 9 }, (_, index) => ({ id: String(index), role: index % 2 ? 'assistant' : 'user', content: 'x'.repeat(2500) })) as never;
  const size = (reserved: number) => boundedHistory(history, true, reserved).reduce((sum, item) => sum + String(item.content).length, 0);
  assert.ok(size(5000) <= 5000 && size(5000) < size(0));
});
