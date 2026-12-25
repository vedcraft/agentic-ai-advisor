'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useState } from 'react';
import { useDarkFactoryStore } from '@/store/dark-factory-store';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { SharedKeyNotice } from '@/components/layout/SharedKeyNotice';
import { readFactoryConversation, type ConversationMessage } from '@/services/conversation-history';

type Message = ConversationMessage;

export function DarkFactoryCopilot() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const openSettings = useModelSettingsStore((settings) => settings.openSettings);
  const neonDatabaseUrl = useModelSettingsStore((settings) => settings.neonDatabaseUrl);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadedKey, setLoadedKey] = useState('');
  const [remoteReadyKey, setRemoteReadyKey] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const { workspaceId, currentStep, organizationName, outcome, sponsor, successMeasure, constraints, autonomy, pilotCandidates, buildPlan, proofTests } = useDarkFactoryStore();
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
  const ask = async (input = question) => {
    const next = input.trim();
    if (!next || pending || loadedKey !== storageKey) return;
    const prior = messages;
    setQuestion(''); setPending(true); setError('');
    setMessages((current) => [...current, { role: 'user' as const, content: next }]);
    try {
      const model = useModelSettingsStore.getState();
      const response = await fetch('/api/advisor/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('factory-chat') }, body: JSON.stringify({ experience: 'factory', scope: workspaceId, question: next, messages: prior, credential: model.credential || undefined, execution: model.loaded ? { provider: model.provider, modelId: model.modelId, endpoint: model.endpoint, region: model.region } : undefined, context: { organizationName, currentStep, outcome, sponsor, successMeasure, constraints, autonomy, selectedPilots: pilotCandidates.filter((item) => item.selected), buildPlan, proofTests } }) });
      const body = await response.json() as { answer?: string; error?: string };
      if (!response.ok || !body.answer) throw new Error(body.error || 'Factory assistant is unavailable.');
      setMessages((current) => [...current, { role: 'assistant' as const, content: body.answer! }]);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Factory assistant is unavailable.'); }
    finally { setPending(false); }
  };
  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && <aside className="mb-3 max-h-[min(650px,calc(100vh-7rem))] w-[min(380px,calc(100vw-2.5rem))] overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-xl" aria-label="Factory guidance">
        <div className="flex items-center justify-between"><h2 className="font-[family-name:var(--font-heading)] text-sm font-semibold">Factory guidance</h2><button type="button" onClick={() => { setMessages([]); setError(''); }} className="text-[11px] text-[var(--color-primary)]">New chat</button></div>
        <p className="mt-2 text-xs text-[var(--color-text-secondary)]">Review these decision points before moving to the next stage.</p>
        <ul className="mt-3 space-y-2 text-xs leading-5">{(suggestions.length ? suggestions : ['Your charter covers the core decision points. Check the evidence and approval gates for this stage.']).map((item) => <li key={item}>• {item}</li>)}</ul>
        <div className="mt-3 space-y-2" aria-live="polite">{messages.map((message, index) => <p key={index} className={'whitespace-pre-wrap rounded-lg p-3 text-xs leading-5 ' + (message.role === 'user' ? 'ml-5 bg-[var(--color-primary-bg)]' : 'mr-5 bg-[var(--color-background)]')}>{message.content}</p>)}</div>
        <SharedKeyNotice className="mt-4" />
        <form onSubmit={(event) => { event.preventDefault(); void ask(); }} className="mt-4 border-t border-[var(--color-border)] pt-4"><label className="text-xs font-semibold">Ask about this factory plan<input value={question} onChange={(event) => setQuestion(event.target.value)} className="mt-2 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2 text-xs" placeholder="What evidence gate is missing?" /></label><button type="button" onClick={openSettings} className="mt-2 block text-[11px] font-semibold text-[var(--color-primary)]">AI settings</button><button type="submit" disabled={pending || !question.trim() || loadedKey !== storageKey} className="mt-2 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{pending ? 'Thinking…' : 'Ask assistant'}</button></form>
        {error && <p role="alert" className="mt-3 text-xs text-[var(--color-primary)]">{error}</p>}
      </aside>}
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="rounded-full bg-[var(--color-primary)] px-4 py-3 text-xs font-semibold text-white shadow-lg">{open ? 'Close guidance' : 'Factory guidance'}</button>
    </div>
  );
}
