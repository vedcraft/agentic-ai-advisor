// SPDX-License-Identifier: Apache-2.0
// One simulated chat turn for demo accounts.
import 'server-only';
import { readWorkspace } from '@/services/workspace-snapshots';
import { wantsResearch } from '@/services/web-search';
import { demoRecall, demoRemember } from './memory';
import { mockAnswer, type DemoState } from './mock';
import { ASSUMPTIONS } from './scenario';

type Step = (label: string) => () => void;
type Turn = { threadId: string; runId: string; question: string; scope: string; knowledgeBase: boolean; webSearch: boolean; factory: boolean };

const pause = () => new Promise((resolve) => setTimeout(resolve, 350));

/** One chat turn for a demo account: the same progress steps and event stream, with no paid calls. */
export async function demoChat(turn: Turn, step: Step): Promise<{ answer: string; response: Response }> {
  const show = async (label: string) => { const done = step(label); await pause(); done(); };
  await show('Reading workspace memory (simulated)');
  const memories = (await demoRecall(turn.scope)).map((item) => item.text);
  if (turn.knowledgeBase) await show('Searching the Agentic Knowledge Base (simulated)');
  const searched = turn.webSearch || wantsResearch(turn.question);
  if (searched) await show('Searching the web (recorded results)');

  const saved = await readWorkspace(turn.scope, 'advisor').catch(() => null) as { advisor?: DemoState } | null;
  // A factory chat has its own workspace ID, so it finds no advisor figures and says so.
  const advisor = saved?.advisor;
  const state = { ...advisor, useCases: advisor?.useCases?.length ? advisor.useCases : undefined, planIncluded: advisor?.useCases?.length ? advisor.planIncluded : undefined, assumptions: advisor?.assumptions ?? ASSUMPTIONS, source: advisor ? 'your workspace assumptions' : 'the demo scenario’s default assumptions' };
  let answer: string;
  if (/^\s*((please|now|also|can you|could you|would you)[\s,]+)*(remember|save)\b/i.test(turn.question)) {
    answer = await demoRemember(turn.scope, turn.question) ? 'Saved to this workspace’s demo memory.' : 'Save the workspace first, then ask me again.';
  } else {
    answer = mockAnswer(turn.question, state, { factory: turn.factory, memories });
  }

  const messageId = crypto.randomUUID();
  const events = [{ type: 'TEXT_MESSAGE_CHUNK', messageId, role: 'assistant', delta: answer }, { type: 'RUN_FINISHED', threadId: turn.threadId, runId: turn.runId }];
  const encoder = new TextEncoder();
  // One event in each chunk, which is what the progress stream expects.
  const stream = new ReadableStream<Uint8Array>({ start(controller) { for (const event of events) controller.enqueue(encoder.encode('data: ' + JSON.stringify(event) + '\n\n')); controller.close(); } });
  return { answer, response: new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } }) };
}
