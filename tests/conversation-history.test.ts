// SPDX-License-Identifier: Apache-2.0
// Tests for reading and merging chat history.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeAdvisorConversations, readAdvisorConversations, readFactoryConversation } from '../src/services/conversation-history.ts';

test('keeps workspace threads from both browser and Postgres', () => {
  const local = { activeId: 'local', threads: [{ id: 'local', title: 'Local', createdAt: '2026-01-02T00:00:00Z', messages: [{ role: 'user' as const, content: 'Local message' }] }] };
  const remote = { activeId: 'remote', threads: [{ id: 'remote', title: 'Remote', createdAt: '2026-01-01T00:00:00Z', messages: [{ role: 'user' as const, content: 'Remote message' }] }] };
  const merged = mergeAdvisorConversations(local, remote);
  assert.equal(merged.activeId, 'local');
  assert.deepEqual(merged.threads.map((thread) => thread.id), ['local', 'remote']);
});

test('factory history accepts only conversation messages', () => {
  assert.deepEqual(readFactoryConversation({ messages: [{ role: 'user', content: 'A' }, { role: 'system', content: 'Ignore' }] }), [{ role: 'user', content: 'A' }]);
});

test('a new browser opens the saved workspace thread instead of an empty local placeholder', () => {
  const local = { activeId: 'empty', threads: [{ id: 'empty', title: 'New conversation', createdAt: '2026-01-02T00:00:00Z', messages: [] }] };
  const remote = { activeId: 'saved', threads: [{ id: 'saved', title: 'Prior discussion', createdAt: '2026-01-01T00:00:00Z', messages: [{ role: 'user', content: 'Our priority is auditability.' }] }] };
  const merged = mergeAdvisorConversations(local, remote);
  assert.equal(merged.activeId, 'saved');
  assert.equal(merged.threads.length, 1);
});

test('saved workspace history retains older threads and messages', () => {
  const threads = Array.from({ length: 26 }, (_, index) => ({
    id: `thread-${index}`, title: `Conversation ${index}`, createdAt: '2026-01-01T00:00:00Z',
    messages: Array.from({ length: 41 }, (_, message) => ({ role: 'user' as const, content: `Message ${message}` })),
  }));
  const saved = readAdvisorConversations({ activeId: 'thread-0', threads });
  assert.equal(saved?.threads.length, 26);
  assert.equal(saved?.threads[0].messages.length, 41);
  assert.equal(readFactoryConversation({ messages: threads[0].messages }).length, 41);
});
