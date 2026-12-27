// SPDX-License-Identifier: Apache-2.0
// The chat conversation (CopilotKit), shared by the advisor and factory assistants. Loaded lazily.
'use client';

import '@copilotkit/react-core/v2/styles.css';

import { useEffect, useState, type ReactNode } from 'react';
import { CopilotChatConfigurationProvider, CopilotChatView, CopilotKitProvider, useAgent, useAgentContext, useCopilotKit } from '@copilotkit/react-core/v2';
import type { AbstractAgent, Message } from '@ag-ui/client';
import { FillApproval } from '@/components/copilot/FillApproval';
import { PROGRESS_RENDERERS } from '@/components/copilot/ProgressSteps';
import { Markdown } from '@/components/ui/markdown';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { useModelSettingsStore } from '@/store/model-settings-store';
import type { ConversationMessage } from '@/services/conversation-history';

const AGENT_ID = 'advisor';
type Request = { scope?: string; experience?: string; knowledgeBase?: boolean; webSearch?: boolean; home?: boolean; keyScope: 'chat' | 'factory-chat' };

/** The stored transcript keeps one question and one answer per turn. */
function toTurns(messages: Message[]): ConversationMessage[] {
  const turns: ConversationMessage[] = [];
  for (const message of messages) {
    if ((message.role !== 'user' && message.role !== 'assistant') || typeof message.content !== 'string' || !message.content) continue;
    const last = turns.at(-1);
    if (message.role === 'assistant' && last?.role === 'assistant') last.content += '\n\n' + message.content;
    else turns.push({ role: message.role, content: message.content });
  }
  return turns;
}

/** Show a stored transcript after a thread switch or a history sync, never over a run in progress. */
function show(agent: AbstractAgent, threadId: string, messages: ConversationMessage[]) {
  if (agent.isRunning || (agent.threadId === threadId && JSON.stringify(toTurns(agent.messages)) === JSON.stringify(messages))) return;
  agent.threadId = threadId;
  agent.setMessages(messages.map((message, index) => ({ id: `${threadId}:${index}`, ...message })));
}

/** The route's own message, taken out of an HTTP error. */
function readable(error: unknown): string {
  const text = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  const found = /"error":("(?:[^"\\]|\\.)*")/.exec(text);
  return found ? JSON.parse(found[1]) as string : text || 'The advisor is unavailable.';
}

// The runtime client only asks the server to stop; ending the request is what actually stops this route.
function abortRequest(agent: AbstractAgent) { (agent as { abortController?: AbortController }).abortController?.abort(); }

/** The question and answer of the turn in progress. */
function latestTurn(messages: Message[]) {
  const turns = toTurns(messages);
  return turns.slice(turns.findLastIndex((item) => item.role === 'user'));
}

function awaitingApproval(messages: Message[]) {
  const answered = new Set(messages.flatMap((item) => item.role === 'tool' ? [item.toolCallId] : []));
  return messages.some((item) => item.role === 'assistant' && item.toolCalls?.some((call) => ['proposeAdrChoice', 'fillFields'].includes(call.function.name) && !answered.has(call.id)));
}

const DECIDE_FIRST = 'Approve or reject the proposal first.';

class Turn {
  active = false;
  stopped = false;
  gone = false;
  mount() { this.gone = false; }
  unmount() { this.gone = true; }
  begin() { this.active = true; this.stopped = false; }
  end() { this.active = false; }
  stop() { this.stopped = true; }
}

export type CopilotThreadProps = {
  threadId: string;
  messages: ConversationMessage[];
  /** Receives only the current turn; add it to the stored transcript with saveTurn. */
  onMessages: (threadId: string, turn: ConversationMessage[]) => void;
  onBusyChange?: (busy: boolean) => void;
  request: Request;
  context: Record<string, unknown>;
  placeholder: string;
  welcome?: (ask: (question: string) => void) => ReactNode;
  /** Components that register CopilotKit tools. */
  children?: ReactNode;
};

function Chat({ threadId, messages, onMessages, onBusyChange, context, welcome, children }: CopilotThreadProps) {
  const { copilotkit } = useCopilotKit();
  const { agent, isReady } = useAgent({ agentId: AGENT_ID });
  const [turn] = useState(() => new Turn());
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(document.documentElement.dataset.theme === 'dark'));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  useAgentContext({ description: 'Workspace', value: JSON.stringify(context) });

  useEffect(() => { if (!turn.active) show(agent, threadId, messages); }, [agent, turn, threadId, messages]);
  useEffect(() => {
    const subscription = agent.subscribe({
      onRunErrorEvent: ({ event }) => { if (!turn.stopped) setError(readable(event.message)); },
      onRunFailed: ({ error: cause }) => { if (!turn.stopped && cause.name !== 'AbortError') setError(readable(cause)); },
      onCustomEvent: ({ event }) => { if (event.name === 'memorySubmitted') window.dispatchEvent(new Event('advisor-memory-saved')); },
    });
    return () => subscription.unsubscribe();
  }, [agent, turn]);

  useEffect(() => {
    turn.mount();
    return () => {
      turn.unmount();
      if (!turn.active) return;
      turn.stop(); copilotkit.stopAgent({ agent }); abortRequest(agent); onBusyChange?.(false);
    };
  }, [agent, turn, copilotkit, onBusyChange]);

  const ask = async (question: string) => {
    const next = question.trim();
    if (!next) return;
    if (turn.active) {
      // The chat view empties the box after submitting, so put the text back afterwards.
      if (awaitingApproval(agent.messages)) { setTimeout(() => setInput(question)); setError(DECIDE_FIRST); }
      return;
    }
    if (!isReady) { setInput(question); setError('The assistant is still connecting. Try again, or reload the page.'); return; }
    turn.begin();
    setBusy(true); onBusyChange?.(true); setInput(''); setError('');
    agent.addMessage({ id: crypto.randomUUID(), role: 'user', content: next });
    onMessages(threadId, latestTurn(agent.messages));
    try {
      // Resolves after the answer, including any approval the user still has to give.
      await copilotkit.runAgent({ agent });
    } catch (cause) {
      if (!turn.stopped) setError(readable(cause));
    } finally {
      turn.end();
      // Progress belongs to the run: drop it, also after a stop or an error.
      agent.setMessages(agent.messages.filter((message) => message.role !== 'activity'));
      // A closed conversation must not be written to whatever replaced it.
      if (!turn.gone) {
        onMessages(threadId, latestTurn(agent.messages));
        setError((current) => current === DECIDE_FIRST ? '' : current);
        setBusy(false); onBusyChange?.(false);
      }
    }
  };

  return <div className={'flex min-h-0 flex-1 flex-col' + (dark ? ' dark' : '')}>
    <FillApproval />
    {children}
    {!agent.messages.length && welcome?.((question) => void ask(question))}
    <div className="min-h-0 flex-1" aria-live="polite">
      <CopilotChatView
        className="h-full text-xs"
        messages={[...agent.messages]}
        isRunning={agent.isRunning}
        welcomeScreen={false}
        inputValue={input}
        onInputChange={setInput}
        onSubmitMessage={(value) => void ask(value)}
        onStop={busy ? () => { turn.stop(); copilotkit.stopAgent({ agent }); abortRequest(agent); } : undefined}
        // keyboardHeight 0: the library lifts the box by the keyboard height, which only suits a full-page chat.
        // Inside the panel it lands on top of the answer; the panel follows the visible viewport instead.
        input={{ disclaimer: () => null, addMenuButton: () => null, keyboardHeight: 0 }}
        messageView={{ assistantMessage: { markdownRenderer: ({ content }: { content: string }) => <Markdown>{content}</Markdown> } }}
      />
    </div>
    {error && <p role="alert" className="px-4 pb-2 text-xs text-[var(--color-primary)]">{error}</p>}
  </div>;
}

export default function CopilotThread(props: CopilotThreadProps) {
  const model = useModelSettingsStore();
  const { keyScope, ...request } = props.request;
  // A thread has its own provider, so errors, input and runs do not follow into the next one.
  return <CopilotKitProvider key={props.threadId} runtimeUrl="/api/advisor/chat" useSingleEndpoint renderActivityMessages={PROGRESS_RENDERERS} enableInspector={false} showDevConsole={false}
    headers={() => sessionAiKeyHeaders(keyScope)}
    properties={{ ...request, credential: model.credential || undefined, execution: model.loaded ? { provider: model.provider, modelId: model.modelId, endpoint: model.endpoint, region: model.region } : undefined }}>
    <CopilotChatConfigurationProvider agentId={AGENT_ID} threadId={props.threadId} labels={{ chatInputPlaceholder: props.placeholder }}>
      <Chat {...props} />
    </CopilotChatConfigurationProvider>
  </CopilotKitProvider>;
}
