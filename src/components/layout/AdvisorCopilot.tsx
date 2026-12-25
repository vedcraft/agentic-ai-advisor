'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useState } from 'react';
import { useAdvisorStore } from '@/store/advisor-store';
import { LAYERS, ADRS, MEMORY_TYPES } from '@/data';
import { calculatePortfolioMetrics, calculateReadiness } from '@/services/calculations';
import type { TabId } from '@/types';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { hasOwnModelKey, useModelSettingsStore } from '@/store/model-settings-store';
import { SharedKeyNotice } from '@/components/layout/SharedKeyNotice';
import { mergeAdvisorConversations, readAdvisorConversations, type AdvisorConversations, type ConversationMessage, type ConversationThread } from '@/services/conversation-history';

type Message = ConversationMessage;
type Thread = ConversationThread;
type Chats = AdvisorConversations;
const newThread = (): Thread => ({ id: crypto.randomUUID(), title: 'New conversation', createdAt: new Date().toISOString(), messages: [] });
const chatKey = (id?: string) => 'agentic-ai-advisor:chat-threads:v1:' + (id || 'local');
const legacyKey = (id?: string) => 'agentic-ai-advisor:chat:' + (id || 'local');
function loadChats(id?: string): Chats {
  const fallback = newThread();
  try {
    const saved = readAdvisorConversations(JSON.parse(localStorage.getItem(accountStorageKey(chatKey(id))) || 'null'));
    if (saved) return saved;
    const old = JSON.parse(localStorage.getItem(accountStorageKey(legacyKey(id))) || 'null') as Message[] | null;
    if (Array.isArray(old)) {
      fallback.messages = old.filter((item) => item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string');
      fallback.title = fallback.messages.find((item) => item.role === 'user')?.content.slice(0, 70) || fallback.title;
    }
  } catch { /* Browser storage is optional. */ }
  return { activeId: fallback.id, threads: [fallback] };
}
const prompts = ['Where is our largest value opportunity?', 'Which capability gaps matter first?', 'What should we do next?'];
const tabs: Array<{ id: TabId; label: string }> = [
  { id: 'case', label: 'Business case' }, { id: 'assess', label: 'Capability' },
  { id: 'architecture', label: 'Architecture' }, { id: 'summary', label: 'Exec summary' },
];

const homePrompts = ['What is an agent harness?', 'Which agentic design patterns should I know?', 'How should agent memory be designed?'];
// Render the two things answers commonly contain: https links and **bold**.
const linkify = (text: string) => text.split(/(https:\/\/[^\s)\]<>"']*[^\s)\]<>"'.,;:*]|\*\*[^*\n]+\*\*)/).map((part, index) => {
  if (!(index % 2)) return part;
  if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
  return <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-[var(--color-primary)] underline">{part}</a>;
});

export function AdvisorCopilot({ home = false }: { home?: boolean }) {
  const state = useAdvisorStore();
  const [open, setOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [knowledgeBase, setKnowledgeBase] = useState(true);
  const needsModel = useModelSettingsStore((settings) => settings.loaded && !settings.configured && !hasOwnModelKey(settings));
  const openSettings = useModelSettingsStore((settings) => settings.openSettings);
  const settingsOpen = useModelSettingsStore((settings) => settings.open);
  const neonDatabaseUrl = useModelSettingsStore((settings) => settings.neonDatabaseUrl);
  const [chats, setChats] = useState<Chats>({ activeId: '', threads: [] });
  const [loadedKey, setLoadedKey] = useState('');
  const [remoteReadyKey, setRemoteReadyKey] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const storageKey = chatKey(state.workspaceId);
  const remoteKey = storageKey + ':' + neonDatabaseUrl;
  const currentThread = chats.threads.find((item) => item.id === chats.activeId);
  const messages = currentThread?.messages || [];

  useEffect(() => {
    queueMicrotask(() => {
      setChats(loadChats(state.workspaceId));
      setLoadedKey(storageKey);
    });
  }, [storageKey, state.workspaceId]);
  useEffect(() => {
    if (loadedKey !== storageKey || !chats.activeId) return;
    try { localStorage.setItem(accountStorageKey(storageKey), JSON.stringify(chats)); } catch { /* Chat remains available in memory. */ }
    if (remoteReadyKey !== remoteKey || !state.workspaceId) return;
    const timer = setTimeout(() => {
      void fetch('/api/workspaces/' + state.workspaceId + '/chat?kind=advisor', {
        method: 'PUT', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('storage') },
        body: JSON.stringify({ history: chats }),
      }).catch(() => undefined);
    }, 650);
    return () => clearTimeout(timer);
  }, [chats, storageKey, loadedKey, remoteReadyKey, remoteKey, state.workspaceId]);

  useEffect(() => {
    if (loadedKey !== storageKey || !state.workspaceId) return;
    const controller = new AbortController();
    void fetch('/api/workspaces/' + state.workspaceId + '/chat?kind=advisor', {
      headers: sessionAiKeyHeaders('storage'), signal: controller.signal,
    }).then(async (response) => {
      if (response.status === 404) return { available: true, history: null };
      if (!response.ok) return { available: false, history: null };
      const body = await response.json() as { history?: unknown };
      return { available: true, history: body.history ?? null };
    }).then((result) => {
      if (controller.signal.aborted || !result.available) return;
      if (result.history) setChats((current) => mergeAdvisorConversations(current, result.history));
      setRemoteReadyKey(remoteKey);
    }).catch(() => undefined);
    return () => controller.abort();
  }, [loadedKey, storageKey, state.workspaceId, remoteKey]);

  const newChat = () => {
    const thread = newThread();
    setChats((current) => ({ activeId: thread.id, threads: [thread, ...current.threads] }));
    setQuestion(''); setError('');
  };

  const send = async (input = question) => {
    const next = input.trim();
    if (!next || pending || !currentThread || loadedKey !== storageKey) return;
    setQuestion('');
    setError('');
    setPending(true);
    const prior = messages;
    const threadId = currentThread.id;
    setChats((current) => ({ ...current, threads: current.threads.map((thread) => thread.id === threadId ? {
      ...thread, title: thread.messages.length ? thread.title : next.slice(0, 70),
      messages: [...thread.messages, { role: 'user' as const, content: next }],
    } : thread) }));
    try {
      const portfolio = calculatePortfolioMetrics(state.useCases, state.assumptions, state.planIncluded);
      // Without a workspace the store holds only defaults, which are not the user's decisions.
      const context = home && !state.workspaceId ? { currentScreen: 'Home' } : {
        decisionSummary: {
          architectureDecisions: ADRS.map((item, index) => {
            const selected = item.options[state.adrChoices[index]];
            return `ADR ${item.num} ${item.title}: ${selected?.id || 'unselected'} ${selected?.name || ''}`.trim();
          }),
          technologyStack: LAYERS.map((layer, index) => {
            const selected = layer.opts[state.stackChoices[index]];
            return `${layer.num} ${layer.name}: ${selected ? `${selected.vendor} / ${selected.name}` : 'unselected'}`;
          }),
          memoryArchitecture: MEMORY_TYPES.map((type) => {
            const selected = type.opts[state.memoryChoices[type.id]];
            const management = type.secondaryOptions.find((option) => option.id === state.memoryManagement[type.id]);
            return `${type.shortLabel}: ${selected ? `${selected.vendor} / ${selected.name}` : 'unselected'}${management ? `; ${management.label}` : ''}`;
          }),
        },
        currentScreen: state.journeyMode === 'guided' ? `Guided journey step ${state.journeyStep}` : state.phase === 'intake' ? `Input editor step ${state.intakeStep + 1}` : state.activeTab,
        organization: state.orgName, industry: state.industry, scope: state.scope,
        priorities: state.goalsText, constraints: state.constraintText, desiredAutomations: state.automateText,
        assumptions: state.assumptions, portfolio, readiness: calculateReadiness(state.maturityLevels),
        useCases: state.useCases.map((item, index) => ({ title: item.title, department: item.dept, inPlan: state.planIncluded[index] })),
        capabilityLevels: LAYERS.map((item, index) => ({ name: item.name, level: state.maturityLevels[index] })),
      };
      const model = useModelSettingsStore.getState();
      const response = await fetch('/api/advisor/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('chat') }, body: JSON.stringify({ question: next, messages: prior, context, scope: state.workspaceId || (home ? 'home' : undefined), knowledgeBase: home && knowledgeBase, threadId, credential: model.credential || undefined, execution: model.loaded ? { provider: model.provider, modelId: model.modelId, endpoint: model.endpoint, region: model.region } : undefined }) });
      const body = await response.json() as { answer?: string; error?: string; memorySubmitted?: boolean };
      if (!response.ok || !body.answer) throw new Error(body.error || 'The advisor is unavailable.');
      if (body.memorySubmitted) window.dispatchEvent(new Event('advisor-memory-saved'));
      setChats((current) => ({ ...current, threads: current.threads.map((thread) => thread.id === threadId ? {
        ...thread, messages: [...thread.messages, { role: 'assistant' as const, content: body.answer! }],
      } : thread) }));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The advisor is unavailable.'); }
    finally { setPending(false); }
  };

  return <div className={'fixed bottom-5 right-5 z-50 print:hidden' + (settingsOpen ? ' hidden' : '')}>
    {open && <section role="dialog" aria-label="Aura Assistant" className={(fullscreen ? 'fixed inset-3 sm:inset-5 ' : 'mb-3 h-[min(650px,calc(100vh-7rem))] w-[min(430px,calc(100vw-2.5rem))] ') + 'flex overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-2xl'}>
      {fullscreen && historyOpen && <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface-alt)] sm:flex" aria-label="Conversation history">
        <div className="border-b border-[var(--color-border)] p-3"><button type="button" onClick={newChat} className="w-full rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white">+ New chat</button></div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2"><h3 className="px-2 py-2 text-[11px] font-semibold uppercase text-[var(--color-text-muted)]">This workspace’s conversations</h3>{chats.threads.map((thread) => <button key={thread.id} type="button" onClick={() => { setChats((current) => ({ ...current, activeId: thread.id })); setError(''); }} aria-current={thread.id === chats.activeId ? 'page' : undefined} className={'mb-1 block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ' + (thread.id === chats.activeId ? 'bg-[var(--color-card)] font-semibold' : 'hover:bg-[var(--color-card)]')}><span className="line-clamp-2">{thread.title}</span><span className="block text-[10px] font-normal text-[var(--color-text-muted)]">{new Date(thread.createdAt).toLocaleDateString()}</span></button>)}</div>
      </aside>}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-[var(--color-border)] p-4"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><h2 className="font-[family-name:var(--font-heading)] text-sm font-semibold">Agentic Copilot</h2><p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">Ask about this screen and your decisions.</p></div><div className="flex shrink-0 items-center gap-1"><button type="button" onClick={newChat} aria-label="Start a new conversation" className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[11px]">New chat</button><button type="button" onClick={() => { setFullscreen((value) => !value); setHistoryOpen(true); }} aria-label={fullscreen ? 'Exit full screen' : 'Open full screen'} className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[11px]">{fullscreen ? 'Exit full screen' : 'Full screen'}</button><button type="button" onClick={() => { setOpen(false); setFullscreen(false); }} aria-label="Close assistant" className="px-1 text-lg">×</button></div></div>
          {fullscreen && <button type="button" onClick={() => setHistoryOpen((value) => !value)} className="mt-2 text-left text-[11px] text-[var(--color-primary)]">{historyOpen ? 'Hide' : 'Show'} history</button>}
          <div className={home ? 'hidden' : 'mt-3 flex gap-2 overflow-x-auto'}>{tabs.map((tab) => <button key={tab.id} type="button" onClick={() => state.setTab(tab.id)} className="shrink-0 rounded-full border border-[var(--color-border)] px-2 py-1 text-[10px] hover:border-[var(--color-primary)]">{tab.label}</button>)}</div></div>
        {fullscreen && historyOpen && <div className="flex gap-2 overflow-x-auto border-b border-[var(--color-border)] p-2 sm:hidden" aria-label="Conversation history">{chats.threads.map((thread) => <button type="button" key={thread.id} onClick={() => setChats((current) => ({ ...current, activeId: thread.id }))} className={'max-w-36 shrink-0 truncate rounded-full border px-2 py-1 text-[10px] ' + (thread.id === chats.activeId ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]')}>{thread.title}</button>)}</div>}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {needsModel && <p className="rounded-lg border border-[var(--color-primary)] bg-[var(--color-primary-bg)] p-3 text-xs leading-5">Use any AI provider you like: OpenAI, Azure OpenAI, Google Gemini, Amazon Bedrock, Groq or OpenRouter. <button type="button" onClick={openSettings} className="font-semibold text-[var(--color-primary)] underline">Set it up in Settings</button> to start chatting.</p>}
          <SharedKeyNotice />
          {messages.length === 0 && <div><p className="text-xs text-[var(--color-text-secondary)]">{home ? 'Ask about agentic AI concepts, patterns, and platforms.' : 'Ask about the modeled portfolio, maturity gaps, architecture choices, or next steps.'}</p><div className="mt-4 space-y-2">{(home ? homePrompts : prompts).map((prompt) => <button type="button" key={prompt} onClick={() => void send(prompt)} className="block w-full rounded-lg border border-[var(--color-border)] p-2.5 text-left text-xs hover:border-[var(--color-primary)]">{prompt}</button>)}</div></div>}
          {messages.map((message, index) => <div key={index} className={'rounded-xl p-3 text-xs leading-5 whitespace-pre-wrap ' + (message.role === 'user' ? 'ml-8 bg-[var(--color-primary-bg)] text-[var(--color-text-primary)]' : 'mr-6 border border-[var(--color-border)] bg-[var(--color-background)]')}>{linkify(message.content)}</div>)}
          {pending && <p className="text-xs text-[var(--color-text-muted)]">Thinking…</p>}
          {error && <p role="alert" className="text-xs text-[var(--color-primary)]">{error}</p>}
        </div>
        <form onSubmit={(event) => { event.preventDefault(); void send(); }} className="border-t border-[var(--color-border)] p-3"><button type="button" onClick={openSettings} className="mb-2 text-[11px] font-semibold text-[var(--color-primary)]">AI settings</button>{home && <label className="mb-2 flex items-center gap-2 text-[11px]"><input type="checkbox" checked={knowledgeBase} onChange={(event) => setKnowledgeBase(event.target.checked)} />Search Agentic Knowledge Base</label>}<div className="flex gap-2"><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={home ? 'Ask about agentic AI…' : 'Ask about this page…'} className="min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-xs" /><button type="submit" disabled={pending || !question.trim() || loadedKey !== storageKey} className="rounded-lg bg-[var(--color-primary)] px-3 text-xs font-semibold text-white disabled:opacity-50">Send</button></div></form>
      </div>
    </section>}
    {!fullscreen && <button type="button" onClick={() => setOpen((current) => !current)} aria-expanded={open} className="rounded-full bg-[var(--color-primary)] px-5 py-3 text-xs font-semibold text-white shadow-lg">{open ? 'Close advisor' : 'Ask VC Copilot'}</button>}
  </div>;
}
