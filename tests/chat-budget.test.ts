// SPDX-License-Identifier: Apache-2.0
// Tests for chat request size limits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boundedHistory, fitContext, relevantDecisions } from '../src/services/chat-budget.ts';
import { saveTurn } from '../src/services/conversation-history.ts';
import { sharedKeyLimitMessage } from '../src/services/provider-config.ts';

const user = (content: string) => ({ id: content, role: 'user' as const, content });
const call = (id: string) => ({ id: 'a' + id, role: 'assistant' as const, content: '', toolCalls: [{ id, type: 'function' as const, function: { name: 'saveMemory', arguments: '{}' } }] });
const result = (toolCallId: string) => ({ id: 't' + toolCallId, role: 'tool' as const, toolCallId, content: 'ok' });

test('drops unanswered and earlier tool calls but keeps the current answered one', () => {
  assert.deepEqual(boundedHistory([user('one'), call('x'), user('two')]).map((item) => item.role), ['user', 'user']);
  assert.deepEqual(boundedHistory([user('one'), call('x'), result('x'), user('two'), call('y'), result('y')]).map((item) => item.role), ['user', 'user', 'assistant', 'tool']);
});

test('caps the total size', () => {
  const many = [user('q'), ...Array.from({ length: 300 }, (_, index) => ({ id: String(index), role: 'assistant' as const, content: 'x'.repeat(7000) })), user('now')];
  assert.ok(JSON.stringify(boundedHistory(many)).length < 45_000);
});

test('keeps goals and planned use cases when the context is too large', () => {
  const context = fitContext({ priorities: 'grow', useCases: [{ title: 'Claims', inPlan: true }], decisionSummary: { technologyStack: ['x'.repeat(9000)] } }, 8000);
  assert.match(context, /grow/);
  assert.match(context, /Claims/);
});

test('sends the decisions being discussed', () => {
  const catalog = '01 Sovereignty: 01-A=Cloud\n05 Orchestration: 05-A=LangGraph';
  assert.equal(relevantDecisions(catalog, 'go with LangGraph'), '05 Orchestration: 05-A=LangGraph\n');
  assert.equal(relevantDecisions(catalog, 'hello'), '01 Sovereignty\n05 Orchestration');
});

test('appends a turn without losing stored messages', () => {
  const stored = [{ role: 'user' as const, content: 'hi' }, { role: 'assistant' as const, content: 'hello' }];
  const asked = saveTurn(stored, [{ role: 'user', content: 'hi' }]);
  assert.equal(asked.length, 3);
  assert.equal(saveTurn(asked, [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'again' }]).length, 4);
});

test('never shows shared account details', () => {
  const shown = sharedKeyLimitMessage('groq', '', new Error('Request too large in organization org_123 on tokens per minute'));
  assert.ok(shown && !shown.includes('org_123'));
  assert.ok(!sharedKeyLimitMessage('groq', '', new Error('Invalid key for org_123'))?.includes('org_123'));
  assert.equal(sharedKeyLimitMessage('groq', '', new Error('The model returned invalid JSON.')), undefined);
});
