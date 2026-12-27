// SPDX-License-Identifier: Apache-2.0
// Assistant panel for the factory screens, with its own chat history.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useState } from 'react';
import { useDarkFactoryStore } from '@/store/dark-factory-store';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import dynamic from 'next/dynamic';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { SharedKeyNotice } from '@/components/layout/SharedKeyNotice';
import { SearchToggles } from '@/components/copilot/SearchToggles';
import { readFactoryConversation, saveTurn, type ConversationMessage } from '@/services/conversation-history';

type Message = ConversationMessage;
const CopilotThread = dynamic(() => import('@/components/copilot/CopilotThread'), { ssr: false, loading: () => <p className="flex-1 text-xs text-[var(--color-text-muted)]">Loading…</p> });

export function DarkFactoryCopilot() {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const [chatId, setChatId] = useState(0);
  const openSettings = useModelSettingsStore((settings) => settings.openSettings);
  const searchWiki = useModelSettingsStore((settings) => settings.searchWiki);
  const searchWeb = useModelSettingsStore((settings) => settings.searchWeb);
  const neonDatabaseUrl = useModelSettingsStore((settings) => settings.neonDatabaseUrl);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadedKey, setLoadedKey] = useState('');
  const [remoteReadyKey, setRemoteReadyKey] = useState('');
  const [pending, setPending] = useState(false);
  const { workspaceId, currentStep, organizationName, outcome, sponsor, scope, successMeasure, constraints, autonomy, pilotCandidates, buildPlan, proofTests } = useDarkFactoryStore();
  const storageKey = 'agentic-ai-advisor:factory-chat:' + (workspaceId || 'local');
  const remoteKey = storageKey + ':' + neonDatabaseUrl;
  useEffect(() => {
    queueMicrotask(() => {
      try {
        setMessages(readFactoryConversation(JSON.parse(localStorage.getItem(accountStorageKey(storageKey)) || '[]')));
      } catch { setMessages([]); }
      setLoadedKey(storageKey);
    });
  }, [storageKey]);
  useEffect(() => {
    if (loadedKey !== storageKey) return;
    try { localStorage.setItem(accountStorageKey(storageKey), JSON.stringify(messages)); } catch { /* Chat remains available in memory. */ }
    if (remoteReadyKey !== remoteKey || !workspaceId) return;
    const timer = setTimeout(() => {
      void fetch('/api/workspaces/' + workspaceId + '/chat?kind=factory', {
        method: 'PUT', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('storage') },
        body: JSON.stringify({ history: { messages } }),
      }).catch(() => undefined);
    }, 650);
    return () => clearTimeout(timer);
  }, [messages, loadedKey, storageKey, remoteReadyKey, remoteKey, workspaceId]);

  useEffect(() => {
    if (loadedKey !== storageKey || !workspaceId) return;
    const controller = new AbortController();
    void fetch('/api/workspaces/' + workspaceId + '/chat?kind=factory', {
      headers: sessionAiKeyHeaders('storage'), signal: controller.signal,
    }).then(async (response) => {
      if (response.status === 404) return { available: true, history: null };
      if (!response.ok) return { available: false, history: null };
      const body = await response.json() as { history?: unknown };
      return { available: true, history: body.history ?? null };
    }).then((result) => {
      if (controller.signal.aborted || !result.available) return;
      if (result.history) setMessages((current) => {
        const remote = readFactoryConversation(result.history);
        return current.length >= remote.length ? current : remote;
      });
      setRemoteReadyKey(remoteKey);
    }).catch(() => undefined);
    return () => controller.abort();
  }, [loadedKey, storageKey, workspaceId, remoteKey]);
  const suggestions = [
    !outcome.trim() && 'Describe the business outcome and current baseline.',
    !sponsor.trim() && 'Name the accountable sponsor for decisions and escalation.',
    !successMeasure.trim() && 'Set a measurable result and a date for the pilot review.',
    constraints.length === 0 && 'Record limits on data, cost, and production actions.',
    currentStep >= 2 && !pilotCandidates.some((pilot) => pilot.selected) && 'Select at least one bounded pilot.',
  ].filter((item): item is string => Boolean(item));
  return (
    <div className="fixed bottom-5 right-5 z-50">
      {opened && <aside className={(open ? 'flex ' : 'hidden ') + 'fixed inset-0 sm:static sm:mb-3 sm:h-[min(650px,calc(100vh-7rem))] sm:w-[380px] flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-xl'} aria-label="Factory guidance">
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between"><h2 className="font-[family-name:var(--font-heading)] text-sm font-semibold">Factory guidance</h2><button type="button" disabled={pending} onClick={() => { setMessages([]); setChatId((value) => value + 1); }} className="ml-auto text-[11px] text-[var(--color-primary)]">New chat</button><button type="button" onClick={() => setOpen(false)} aria-label="Close guidance" className="pl-3 text-lg sm:hidden">×</button></div>
          {!messages.length && <SharedKeyNotice className="mt-3" />}
          <button type="button" onClick={openSettings} className="mt-2 block text-[11px] font-semibold text-[var(--color-primary)]">AI settings</button>
          <SearchToggles />
        </div>
        {loadedKey === storageKey && <CopilotThread key={storageKey} threadId={storageKey + ':' + chatId} messages={messages} onMessages={(_, next) => setMessages((current) => saveTurn(current, next))} onBusyChange={setPending}
          request={{ keyScope: 'factory-chat', experience: 'factory', scope: workspaceId, knowledgeBase: searchWiki, webSearch: searchWeb }}
          context={{ organizationName, currentStep, outcome, sponsor, boundary: scope, successMeasure, constraints, autonomy, selectedPilots: pilotCandidates.filter((item) => item.selected), buildPlan, proofTests }}
          placeholder="What evidence gate is missing?"
          welcome={() => <div className="min-h-0 overflow-y-auto px-5 pt-3"><p className="text-xs text-[var(--color-text-secondary)]">Review these decision points before moving to the next stage.</p><ul className="mt-3 space-y-2 text-xs leading-5">{(suggestions.length ? suggestions : ['Your charter covers the core decision points. Check the evidence and approval gates for this stage.']).map((item) => <li key={item}>• {item}</li>)}</ul></div>} />}
      </aside>}
      <button type="button" onClick={() => { setOpened(true); setOpen((value) => !value); }} aria-expanded={open} className="rounded-full bg-[var(--color-primary)] px-4 py-3 text-xs font-semibold text-white shadow-lg">{open ? 'Close guidance' : 'Factory guidance'}</button>
    </div>
  );
}
