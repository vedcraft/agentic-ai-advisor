// SPDX-License-Identifier: Apache-2.0
// What a chat request may carry: history, workspace context and the ADR catalog, each with a size limit.
import type { Message } from '@ag-ui/client';

const cut = (text: string, max: number) => text.length > max ? text.slice(0, max) + ' [truncated]' : text;
const textOf = (message: Message) => typeof message.content === 'string' ? message.content : '';
const size = (message: Message) => textOf(message).length + ('toolCalls' in message && message.toolCalls ? JSON.stringify(message.toolCalls).length : 0);

/**
 * The browser's history, made safe to send. Earlier turns keep their text only, the current turn keeps
 * tool calls that have a result (a call stopped midway has none), and the total is capped.
 * `reserved` characters of a tight total are kept for something else.
 */
export function boundedHistory(messages: Message[] | undefined, tight = false, reserved = 0): Message[] {
  const usable = (Array.isArray(messages) ? messages : []).filter((item) => item && ['user', 'assistant', 'tool'].includes(item.role));
  const userAt = usable.flatMap((item, index) => item.role === 'user' ? [index] : []);
  const current = userAt.at(-1);
  if (current === undefined) return [];

  const previousAnswer = usable.slice(0, current).findLastIndex((item) => item.role === 'assistant' && textOf(item));
  const limit = (item: Message, index: number) => !tight ? 7000 : item.role === 'user' ? 1500 : index === previousAnswer ? 2500 : 500;
  const earlier = usable.slice(userAt.at(-5) ?? 0, current).flatMap((item, offset): Message[] => {
    const text = textOf(item);
    if (item.role === 'tool' || !text) return [];
    return [{ id: item.id, role: item.role, content: cut(text, limit(item, (userAt.at(-5) ?? 0) + offset)) } as Message];
  });

  const after = usable.slice(current + 1).slice(-8);
  const answered = new Set(after.flatMap((item) => item.role === 'tool' ? [item.toolCallId] : []));
  const offered = new Set<string>();
  const turn = after.flatMap((item): Message[] => {
    if (item.role === 'tool') return offered.has(item.toolCallId) ? [{ ...item, content: cut(textOf(item), 2000) }] : [];
    if (item.role !== 'assistant') return [];
    const calls = (item.toolCalls ?? []).filter((call) => answered.has(call.id) && call.function.arguments.length <= 8000);
    calls.forEach((call) => offered.add(call.id));
    const content = cut(textOf(item), 7000);
    return content || calls.length ? [{ ...item, content, toolCalls: calls.length ? calls : undefined }] : [];
  });
  const question = { id: usable[current].id, role: 'user', content: cut(textOf(usable[current]), tight ? 6000 : 7000) } as Message;

  let total = [question, ...turn, ...earlier].reduce((sum, item) => sum + size(item), 0);
  const max = tight ? 10_000 - reserved : 40_000;
  while (earlier.length && total > max) total -= size(earlier.shift()!);
  return [...earlier, question, ...turn];
}

/** Workspace context as JSON within `limit`. Goals and planned use cases are the last things to go. */
export function fitContext(workspace: Record<string, unknown>, limit: number): string {
  const full = JSON.stringify(workspace);
  if (full.length <= limit) return full;
  const clip = (value: unknown) => typeof value === 'string' ? value.slice(0, limit < 10_000 ? 600 : 1200) : value;
  const trimmed: Record<string, unknown> = {
    ...workspace,
    priorities: clip(workspace.priorities), constraints: clip(workspace.constraints), desiredAutomations: clip(workspace.desiredAutomations),
    useCases: Array.isArray(workspace.useCases) ? workspace.useCases.filter((item) => item && typeof item === 'object' && item.inPlan) : undefined,
  };
  const summary = trimmed.decisionSummary as Record<string, unknown> | undefined;
  const steps = [
    () => undefined,
    () => { if (summary) trimmed.decisionSummary = { architectureDecisions: summary.architectureDecisions }; },
    () => { delete trimmed.capabilityLevels; },
    () => { delete trimmed.decisionSummary; },
  ];
  let result = full;
  for (const step of steps) {
    step();
    result = JSON.stringify(trimmed);
    if (result.length <= limit) return result;
  }
  return result.slice(0, limit);
}

const COMMON = new Set('about after also architecture been change choice choose decide decision does from have into like make model models option options pick record records select should than that them then these they this those want what when which will with would your'.split(' '));

/** The ADR catalog lines the conversation is about; only numbers and titles when it names none. */
export function relevantDecisions(catalog: string, conversation: string, max = 2500): string {
  const lines = catalog.split('\n').filter(Boolean);
  const text = conversation.toLowerCase();
  const numbers = new Set([...text.matchAll(/\badr\W{0,2}0*(\d+)|\b0*(\d+)-[a-z]\b/g)].map((match) => Number(match[1] ?? match[2])));
  const words = [...new Set(text.match(/[a-z]{4,}/g) ?? [])].filter((word) => !COMMON.has(word));
  const scored = lines.map((line) => {
    const lower = line.toLowerCase();
    return { line, score: (numbers.has(parseInt(line, 10)) ? 100 : 0) + words.filter((word) => lower.includes(word)).length };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score);
  let result = '';
  for (const { line } of scored) if (result.length + line.length < max) result += line + '\n';
  return result || lines.map((line) => line.split(':')[0]).join('\n').slice(0, max);
}
