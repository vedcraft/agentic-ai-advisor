// SPDX-License-Identifier: Apache-2.0
// The assistant panel: conversation threads, their persistence and the context sent with each question.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useRef, useState } from 'react';
import { useAdvisorStore } from '@/store/advisor-store';
import { LAYERS, ADRS, MEMORY_TYPES, SANDBOX_OPTIONS } from '@/data';
import { selectedOptions } from '@/services/calculations';
import { calculatePortfolioMetrics, calculateReadiness } from '@/services/calculations';
import type { TabId } from '@/types';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import dynamic from 'next/dynamic';
import { hasOwnModelKey, useModelSettingsStore } from '@/store/model-settings-store';
import { SharedKeyNotice } from '@/components/layout/SharedKeyNotice';
import { SearchToggles } from '@/components/copilot/SearchToggles';
import { mergeAdvisorConversations, openArea, readAdvisorConversations, type AdvisorConversations, type ConversationMessage, type ConversationThread, saveTurn } from '@/services/conversation-history';

type Message = ConversationMessage;
type Thread = ConversationThread;
type Chats = AdvisorConversations;
// CopilotKit is large, so load it only when the assistant is first opened.
const CopilotThread = dynamic(() => import('@/components/copilot/CopilotThread'), { ssr: false, loading: () => <p className="flex-1 p-4 text-xs text-[var(--color-text-muted)]">Loading…</p> });
const AdrApproval = dynamic(() => import('@/components/copilot/AdrApproval').then((module) => module.AdrApproval), { ssr: false });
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
const prompts = ['Which use case has the highest NPV, and why?', 'Which capability gaps block the selected use cases?', 'Which architecture decisions are still open?'];
const tabs: Array<{ id: TabId; label: string }> = [
  { id: 'case', label: 'Business case' }, { id: 'assess', label: 'Capability' },
  { id: 'architecture', label: 'Architecture' }, { id: 'summary', label: 'Exec summary' },
];

const homePrompts = ['What is an agent harness?', 'Which agentic design patterns should I know?', 'How should agent memory be designed?'];

export function AdvisorCopilot({ home = false }: { home?: boolean }) {
  const state = useAdvisorStore();
  const [open, setOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const searchWiki = useModelSettingsStore((settings) => settings.searchWiki);
  const searchWeb = useModelSettingsStore((settings) => settings.searchWeb);
  const needsModel = useModelSettingsStore((settings) => settings.loaded && !settings.configured && !hasOwnModelKey(settings));
  const openSettings = useModelSettingsStore((settings) => settings.openSettings);
  const settingsOpen = useModelSettingsStore((settings) => settings.open);
  const neonDatabaseUrl = useModelSettingsStore((settings) => settings.neonDatabaseUrl);
  const [chats, setChats] = useState<Chats>({ activeId: '', threads: [] });
  const [loadedKey, setLoadedKey] = useState('');
  const [remoteReadyKey, setRemoteReadyKey] = useState('');
  const [pending, setPending] = useState(false);
  const storageKey = chatKey(state.workspaceId);
  const remoteKey = storageKey + ':' + neonDatabaseUrl;
  const currentThread = chats.threads.find((item) => item.id === chats.activeId);
  const messages = currentThread?.messages || [];
  // Each part of the product keeps its own conversation.
  const area = home ? 'home' : state.journeyMode === 'guided' || state.phase === 'intake' ? 'use-cases'
    : state.activeTab === 'stack' || state.activeTab === 'adr' ? 'architecture' : state.activeTab;
  const shownArea = useRef('');

  useEffect(() => {
    if (!open || !fullscreen) return;
    const exit = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setFullscreen(false); } };
    window.addEventListener('keydown', exit, true);
    return () => window.removeEventListener('keydown', exit, true);
  }, [open, fullscreen]);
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

  useEffect(() => {
    // An answer in progress finishes in its own conversation first.
    if (loadedKey !== storageKey || pending) return;
    const shown = [storageKey, area, remoteReadyKey].join(' ');
    if (shownArea.current === shown) return;
    shownArea.current = shown;
    queueMicrotask(() => setChats((current) => openArea(current, area, newThread)));
  }, [area, loadedKey, storageKey, remoteReadyKey, pending]);

  const newChat = () => {
    const thread = { ...newThread(), area };
    if (pending) return;
    setChats((current) => ({ activeId: thread.id, threads: [thread, ...current.threads] }));
  };

  const saveMessages = (threadId: string, next: Message[]) => setChats((current) => ({ ...current, threads: current.threads.map((thread) => thread.id === threadId ? {
    ...thread, title: thread.messages.length ? thread.title : next[0]?.content.slice(0, 70) || thread.title, messages: saveTurn(thread.messages, next),
  } : thread) }));
  // Sent with every message, so the assistant sees the screen as it is now.
  const context = () => {
    // Without a workspace the store holds only defaults, which are not the user's decisions.
    if (home && !state.workspaceId) return { currentScreen: 'Home' };
    const portfolio = calculatePortfolioMetrics(state.useCases, state.assumptions, state.planIncluded);
    return {
        decisionSummary: {
          architectureDecisions: ADRS.map((item, index) => {
            const selected = item.options[state.adrChoices[index]];
            return `ADR ${item.num} ${item.title}: ${selected?.id || 'unselected'} ${selected?.name || ''}`.trim();
          }),
          technologyStack: LAYERS.map((layer, index) => {
            const picks = selectedOptions(LAYERS, index, state.stackChoices, state.extraFrameworks);
            return `${layer.num} ${layer.name}: ${picks.map((pick) => `${pick.vendor} / ${pick.name}`).join(', ') || 'unselected'}`;
          }),
          agentSandbox: SANDBOX_OPTIONS.find((option) => option.id === state.sandboxChoice)?.name ?? 'unselected',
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
  };

  // iOS keeps fixed elements full height behind the keyboard, so on phones the panel tracks the visible area.
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!open || !viewport) return;
    const fit = () => {
      const style = panel.current?.style;
      if (!style) return;
      const phone = window.matchMedia('(max-width: 639px)').matches;
      style.height = phone ? `${viewport.height}px` : '';
      style.transform = phone ? `translateY(${viewport.offsetTop}px)` : '';
    };
    fit();
    viewport.addEventListener('resize', fit);
    viewport.addEventListener('scroll', fit);
    return () => { viewport.removeEventListener('resize', fit); viewport.removeEventListener('scroll', fit); };
  }, [open, opened]);

  // The guided journey has Back and Next buttons along the bottom; sit above them.
  const aboveFooter = !home && state.journeyMode === 'guided' && state.journeyStep !== 1;

  return <div className={'fixed right-5 z-50 print:hidden ' + (aboveFooter ? 'bottom-20' : 'bottom-5') + (settingsOpen ? ' hidden' : '')}>
    {opened && <section ref={panel} role="dialog" aria-label="Aura Assistant" className={'group ' + (!open ? 'hidden ' : 'flex ') + (fullscreen ? 'fixed inset-0 sm:inset-5 ' : 'fixed inset-0 sm:static sm:mb-3 sm:h-[min(650px,calc(100vh-11rem))] sm:w-[430px] ') + 'overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-2xl'}>
      {fullscreen && historyOpen && <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface-alt)] sm:flex" aria-label="Conversation history">
        <div className="border-b border-[var(--color-border)] p-3"><button type="button" onClick={newChat} className="w-full rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white">+ New chat</button></div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2"><h3 className="px-2 py-2 text-[11px] font-semibold uppercase text-[var(--color-text-muted)]">This workspace’s conversations</h3>{chats.threads.map((thread) => <button key={thread.id} type="button" disabled={pending} onClick={() => setChats((current) => ({ ...current, activeId: thread.id }))} aria-current={thread.id === chats.activeId ? 'page' : undefined} className={'mb-1 block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ' + (thread.id === chats.activeId ? 'bg-[var(--color-card)] font-semibold' : 'hover:bg-[var(--color-card)]')}><span className="line-clamp-2">{thread.title}</span><span className="block text-[10px] font-normal text-[var(--color-text-muted)]">{new Date(thread.createdAt).toLocaleDateString()}</span></button>)}</div>
      </aside>}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-[var(--color-border)] p-4"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><h2 className="font-[family-name:var(--font-heading)] text-sm font-semibold">VC Advisor</h2><p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">Ask about this screen and your decisions.</p></div><div className="flex shrink-0 items-center gap-1"><button type="button" onClick={newChat} aria-label="Start a new conversation" className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[11px]">New chat</button><button type="button" onClick={() => { setFullscreen((value) => !value); setHistoryOpen(true); }} aria-label={fullscreen ? 'Exit full screen' : 'Open full screen'} className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[11px]">{fullscreen ? 'Exit full screen' : 'Full screen'}</button><button type="button" onClick={() => { setOpen(false); setFullscreen(false); }} aria-label="Close assistant" className="px-1 text-lg">×</button></div></div>
          {fullscreen && <button type="button" onClick={() => setHistoryOpen((value) => !value)} className="mt-2 text-left text-[11px] text-[var(--color-primary)]">{historyOpen ? 'Hide' : 'Show'} history</button>}
          <div className={home ? 'hidden' : 'mt-3 flex gap-2 overflow-x-auto'}>{tabs.map((tab) => <button key={tab.id} type="button" onClick={() => state.setTab(tab.id)} className="shrink-0 rounded-full border border-[var(--color-border)] px-2 py-1 text-[10px] hover:border-[var(--color-primary)]">{tab.label}</button>)}</div></div>
        {fullscreen && historyOpen && <div className="flex gap-2 overflow-x-auto border-b border-[var(--color-border)] p-2 sm:hidden" aria-label="Conversation history">{chats.threads.map((thread) => <button type="button" key={thread.id} disabled={pending} onClick={() => setChats((current) => ({ ...current, activeId: thread.id }))} className={'max-w-36 shrink-0 truncate rounded-full border px-2 py-1 text-[10px] ' + (thread.id === chats.activeId ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]')}>{thread.title}</button>)}</div>}
        <div className="empty:hidden space-y-3 px-4 pt-4">
          {needsModel && <p className="rounded-lg border border-[var(--color-primary)] bg-[var(--color-primary-bg)] p-3 text-xs leading-5">Use any AI provider you like: OpenAI, Azure OpenAI, Google Gemini, Amazon Bedrock, Groq or OpenRouter. <button type="button" onClick={openSettings} className="font-semibold text-[var(--color-primary)] underline">Set it up in Settings</button> to start chatting.</p>}
          {!messages.length && <SharedKeyNotice />}
        </div>
        {loadedKey === storageKey && currentThread ? <CopilotThread key={storageKey} threadId={currentThread.id} messages={messages} onMessages={saveMessages} onBusyChange={setPending}
          request={{ keyScope: 'chat', scope: state.workspaceId || (home ? 'home' : undefined), knowledgeBase: searchWiki, webSearch: searchWeb, home }}
          context={context()} placeholder={home ? 'Ask about agentic AI…' : 'Ask about this page…'}
          welcome={(ask) => <div className="px-4 pt-4"><p className="text-xs text-[var(--color-text-secondary)]">{home ? 'Ask about agentic AI concepts, patterns, and platforms.' : 'Ask about use cases, maturity gaps or architecture decisions.'}</p><div className="mt-4 space-y-2">{(home ? homePrompts : prompts).map((prompt) => <button type="button" key={prompt} onClick={() => ask(prompt)} className="block w-full rounded-lg border border-[var(--color-border)] p-2.5 text-left text-xs hover:border-[var(--color-primary)]">{prompt}</button>)}</div></div>}>
          {(!home || state.workspaceId) && <AdrApproval />}
        </CopilotThread> : <div className="flex-1" />}
        <div className="border-t border-[var(--color-border)] p-3 max-sm:group-has-[textarea:focus]:hidden"><button type="button" onClick={openSettings} className="mb-2 text-[11px] font-semibold text-[var(--color-primary)]">AI settings</button><SearchToggles /></div>
      </div>
    </section>}
    {!fullscreen && <button type="button" onClick={() => { setOpened(true); setOpen((current) => !current); }} aria-expanded={open} aria-label={open ? 'Close advisor' : 'Ask VC Advisor'} title={open ? undefined : 'Ask VC Advisor'} className={(open ? 'hidden sm:inline-block ' : '') + 'rounded-full bg-[var(--color-primary)] text-xs font-semibold text-white shadow-lg hover:bg-[var(--color-signal-dark)] ' + (open || home ? 'px-5 py-3' : 'flex h-12 w-12 items-center justify-center')}>
      {/* In the workspace a labelled button would cover the actions at the right of a table. */}
      {open ? 'Close advisor' : home ? 'Ask VC Advisor' : <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-8 8H4l2-3.5A8 8 0 1 1 21 12Z" /><path d="M9 12h.01M13 12h.01M17 12h.01" /></svg>}
    </button>}
  </div>;
}
