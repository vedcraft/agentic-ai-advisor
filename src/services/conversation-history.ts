// SPDX-License-Identifier: Apache-2.0
// Validates, merges and bounds saved chat threads.
export type ConversationMessage = { role: 'user' | 'assistant'; content: string };
export type ConversationThread = { id: string; title: string; createdAt: string; messages: ConversationMessage[]; area?: string };
export type AdvisorConversations = { activeId: string; threads: ConversationThread[] };

const validMessage = (value: unknown): value is ConversationMessage => Boolean(value && typeof value === 'object' && ['user', 'assistant'].includes((value as ConversationMessage).role) && typeof (value as ConversationMessage).content === 'string');

export function readMessages(value: unknown): ConversationMessage[] {
  return Array.isArray(value) ? value.filter(validMessage) : [];
}

export function readAdvisorConversations(value: unknown): AdvisorConversations | null {
  if (!value || typeof value !== 'object' || !Array.isArray((value as AdvisorConversations).threads)) return null;
  const raw = value as AdvisorConversations;
  const threads = raw.threads.filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.createdAt === 'string').map((item) => ({ ...item, messages: readMessages(item.messages) }));
  if (!threads.length) return null;
  return { activeId: threads.some((item) => item.id === raw.activeId) ? raw.activeId : threads[0].id, threads };
}

export function mergeAdvisorConversations(local: AdvisorConversations, remote: unknown): AdvisorConversations {
  const saved = readAdvisorConversations(remote);
  if (!saved) return local;
  if (!local.threads.some((thread) => thread.messages.length > 0)) return saved;
  const byId = new Map(saved.threads.map((thread) => [thread.id, thread]));
  for (const thread of local.threads) {
    const previous = byId.get(thread.id);
    if (!previous || thread.messages.length >= previous.messages.length) byId.set(thread.id, thread);
  }
  const threads = [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { activeId: threads.some((item) => item.id === local.activeId) ? local.activeId : saved.activeId, threads };
}

/**
 * Show the latest conversation of this part of the product. With none, start a clean one,
 * reusing an empty conversation so switching screens does not pile them up.
 */
export function openArea(chats: AdvisorConversations, area: string, fresh: () => ConversationThread): AdvisorConversations {
  if (chats.threads.find((item) => item.id === chats.activeId)?.area === area) return chats;
  const own = chats.threads.find((item) => item.area === area);
  if (own) return { ...chats, activeId: own.id };
  const empty = chats.threads.find((item) => !item.messages.length);
  const thread = { ...(empty ?? fresh()), area };
  return { activeId: thread.id, threads: [thread, ...chats.threads.filter((item) => item.id !== thread.id)] };
}

/** Add one turn (the question, then the question with its answer) without replacing what is already stored. */
export function saveTurn(current: ConversationMessage[], turn: ConversationMessage[]): ConversationMessage[] {
  const at = current.findLastIndex((item) => item.role === 'user');
  const asked = at >= 0 && current[at].content === turn[0]?.content;
  // A question on its own is a new one unless it is already the last, unanswered message.
  if (asked && (turn.length > 1 || at === current.length - 1)) return [...current.slice(0, at), ...turn];
  return [...current, ...turn];
}

export function readFactoryConversation(value: unknown): ConversationMessage[] {
  if (value && typeof value === 'object' && 'messages' in value) return readMessages((value as { messages: unknown }).messages);
  return readMessages(value);
}
