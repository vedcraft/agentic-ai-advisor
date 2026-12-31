// SPDX-License-Identifier: Apache-2.0
// Loads and autosaves the advisor workspace. A new store field must be listed in `snapshot()` to survive a reload.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect } from 'react';
import { create } from 'zustand';
import { LAYERS } from '@/data';
import { useAdvisorStore } from '@/store/advisor-store';
import { useArchitectureStore } from '@/store/architecture-store';
import type { AppState, TabId } from '@/types';
import type { ArchSelection } from '@/types/architecture';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { useModelSettingsStore } from '@/store/model-settings-store';

const ID_KEY = 'agentic-ai-advisor:workspace-id:v1';
const snapshotKey = (id: string) => 'agentic-ai-advisor:workspace:' + id;
type SavedWorkspace = { advisor: Partial<AppState>; architecture: ArchSelection[] };


// Older builds kept checklist answers outside the account snapshot. Import only
// the current workspace's missing layers after the server has had a chance to load.
function importLocalAnswers(id: string) {
  const state = useAdvisorStore.getState();
  if (state.workspaceId !== id) return;
  const checks = { ...state.maturityChecks };
  const no = { ...state.maturityNo };
  const keys: string[] = [];
  for (const { num } of LAYERS) {
    const key = 'maturity.checklist.v1.workspace.' + id + '.' + num;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const groups: unknown = JSON.parse(raw);
      if (!Array.isArray(groups)) continue;
      keys.push(key);
      if (checks[num] !== undefined) continue;
      checks[num] = [];
      no[num] = [];
      groups.forEach((row, level) => {
        if (!Array.isArray(row)) return;
        row.forEach((value, index) => {
          const statement = `${level + 1}.${index + 1}`;
          if (value === 'yes') checks[num].push(statement);
          if (value === 'no') no[num].push(statement);
        });
      });
    } catch { /* Leave unreadable entries untouched. */ }
  }
  if (!keys.length) return;
  useAdvisorStore.setState({ maturityChecks: checks, maturityNo: no });
  // The subscriber writes synchronously. Keep the old keys if that write failed.
  try {
    const cached = JSON.parse(localStorage.getItem(accountStorageKey(snapshotKey(id))) ?? 'null');
    if (JSON.stringify(cached?.advisor?.maturityChecks) === JSON.stringify(checks) &&
        JSON.stringify(cached?.advisor?.maturityNo) === JSON.stringify(no)) {
      for (const key of keys) localStorage.removeItem(key);
    }
  } catch { /* Retry the import on the next visit. */ }
}

function snapshot(): SavedWorkspace {
  const state = useAdvisorStore.getState();
  const fields: (keyof AppState)[] = [
    'phase', 'intakeStep', 'journeyMode', 'journeyStep', 'journeyVisited', 'journeyCompleted',
    'orgName', 'organizationContext', 'industry', 'scope', 'currency', 'activeTab',
    'selectedItemIndex', 'assumptions', 'automateText', 'goalsText', 'constraintText',
    'desiredUseCaseCount', 'maturityLevels', 'maturityScoring', 'maturityChecks', 'maturityNo', 'stackChoices', 'extraFrameworks', 'useCases', 'planIncluded',
    'memoryChoices', 'memoryManagement', 'sandboxChoice', 'adrChoices', 'recommendationStatus',
    'recommendationNarrative', 'retrievedMemoryInsights', 'recommendationError',
    'portfolioInputSignature', 'decisionTrace', 'revealedUseCaseCount',
  ];
  const advisor: Record<string, unknown> = {};
  for (const field of fields) advisor[field] = state[field];
  return { advisor: advisor as Partial<AppState>, architecture: useArchitectureStore.getState().selections };
}

function pendingKey(id: string) {
  return accountStorageKey('advisor-unsynced:' + id);
}

function hasPendingSave(id: string) {
  try { return localStorage.getItem(pendingKey(id)) !== null; } catch { return false; }
}

const labels = {
  loading: 'Checking workspace…',
  queued: 'Autosave pending',
  saving: 'Saving…',
  saved: 'Saved to account',
  local: 'Saved in this browser only',
  failed: 'Changes not saved',
  unavailable: 'Couldn’t load account workspace',
};
type SaveState = keyof typeof labels;
const useSaveState = create<{ status: SaveState; retry?: () => void }>(() => ({ status: 'loading' }));

export function WorkspaceSaveStatus({ prominent = false }: { prominent?: boolean }) {
  const { status, retry } = useSaveState();
  const warning = status === 'local' || status === 'failed' || status === 'unavailable';
  return (
    <span className={prominent ? 'flex flex-col-reverse items-center gap-1.5 text-xs font-medium' : 'inline-flex flex-wrap items-center gap-1.5 text-[11px] font-medium'}>
      <span role="status" aria-live="polite" aria-atomic="true" className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className={warning ? 'text-amber-500' : status === 'saved' ? 'text-emerald-500' : 'motion-safe:animate-pulse'}>
          {warning ? '!' : status === 'saved' ? '✓' : '●'}
        </span>
        {labels[status]}
      </span>
      <button
        type="button"
        onClick={retry}
        disabled={!retry || (!warning && status !== 'queued')}
        className={prominent
          ? 'inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-primary)] bg-[var(--color-primary-bg)] px-5 py-3 text-sm font-semibold text-[var(--color-primary)] enabled:cursor-pointer enabled:hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-90'
          : 'rounded-full border border-current px-3 py-1 font-semibold transition-colors enabled:cursor-pointer enabled:hover:bg-current/10 disabled:opacity-60'}
      >
        {prominent && <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z M8 3v6h8V3 M7 21v-8h10v8"/></svg>}
        Save
      </button>
    </span>
  );
}

/** Read-only consumers never write a snapshot or change the editor’s save status. */
export function WorkspacePersistence({ initialTab, startUseCaseJourney = false, readOnly = false }: { initialTab?: TabId; startUseCaseJourney?: boolean; readOnly?: boolean }) {
  useEffect(() => {
    let active = true;
    let applying = false;
    let checked = false;
    let checking = false;
    let writing = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const current = useAdvisorStore.getState();
    let id = current.workspaceId;
    let saved: SavedWorkspace | null = null;
    try {
      id ||= localStorage.getItem(accountStorageKey(ID_KEY)) || crypto.randomUUID();
      saved = JSON.parse(localStorage.getItem(accountStorageKey(snapshotKey(id))) || 'null');
      if (!readOnly) localStorage.setItem(accountStorageKey(ID_KEY), id);
    } catch { id ||= crypto.randomUUID(); }
    const workspaceId = id;
    const url = '/api/workspaces/' + workspaceId + '?kind=advisor';
    let pending = !!saved && hasPendingSave(workspaceId);
    let cached = !!saved;

    function status(value: SaveState) {
      if (active && !readOnly) useSaveState.setState({ status: value, retry });
    }
    function applyLink(advisor: Partial<AppState>) {
      // Resume an unfinished journey, including its selected assessment layer.
      if (startUseCaseJourney) {
        if (advisor.journeyMode !== 'guided' || advisor.journeyCompleted || !advisor.journeyStep) {
          useAdvisorStore.getState().startJourney();
        }
      } else if (initialTab) {
        useAdvisorStore.getState().exitJourney();
        if (advisor.activeTab !== initialTab) useAdvisorStore.getState().setTab(initialTab);
      }
    }
    function hydrate(data: SavedWorkspace | null) {
      applying = true;
      try {
        const advisor = data?.advisor ?? {};
        useAdvisorStore.getState().hydrateWorkspace(workspaceId, advisor);
        if (data?.architecture) useArchitectureStore.setState({ selections: data.architecture });
        applyLink(advisor);
      } finally {
        applying = false;
      }
    }
    if (!current.workspaceHydrated || !current.workspaceId) hydrate(saved);
    else applyLink(current);
    let latest = JSON.stringify(snapshot());

    function cache() {
      try {
        localStorage.setItem(accountStorageKey(ID_KEY), workspaceId);
        localStorage.setItem(accountStorageKey(snapshotKey(workspaceId)), latest);
        if (pending) localStorage.setItem(pendingKey(workspaceId), '1');
        cached = true;
      } catch { cached = false; }
    }
    // Only one PUT at a time. If another edit lands mid-request, send the latest snapshot next.
    async function flush() {
      if (readOnly || !checked || !pending || writing || !active) return;
      clearTimeout(timer);
      writing = true;
      status('saving');
      const data = latest;
      try {
        const response = await fetch(url, {
          method: 'PUT', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('storage') },
          body: '{"snapshot":' + data + '}',
          keepalive: new Blob([data]).size < 64000,
          signal: AbortSignal.timeout(20000),
        });
        if (!response.ok || (await response.json()).saved !== true) throw new Error('Save not confirmed');
        if (data !== latest) return;
        pending = false;
        try {
          if (localStorage.getItem(accountStorageKey(snapshotKey(workspaceId))) === data) {
            localStorage.removeItem(pendingKey(workspaceId));
          }
        } catch { /* The server confirmed this save even if browser storage is unavailable. */ }
        status('saved');
      } catch {
        if (data === latest) status(cached ? 'local' : 'failed');
      } finally {
        writing = false;
        if (data !== latest) void flush();
      }
    }
    function persist() {
      if (applying || !active || useAdvisorStore.getState().workspaceId !== workspaceId) return;
      const data = JSON.stringify(snapshot());
      if (latest === data) return;
      latest = data;
      pending = true;
      cache();
      clearTimeout(timer);
      if (checked) {
        status(writing ? 'saving' : 'queued');
        timer = setTimeout(flush, 700);
      } else if (checking) status('saving');
      else status(cached ? 'local' : 'failed');
    }
    async function load() {
      if (checking || !active) return;
      checking = true;
      status(pending ? 'saving' : 'loading');
      try {
        const response = await fetch(url, { headers: sessionAiKeyHeaders('storage'), signal: AbortSignal.timeout(15000) });
        if (!response.ok && response.status !== 404) throw new Error('Workspace unavailable');
        const body = response.ok ? await response.json() as { snapshot?: SavedWorkspace; seeded?: boolean } : {};
        if (!active) return;
        if (response.ok && !body.snapshot?.advisor) throw new Error('Invalid workspace');
        checked = true;
        // A delayed GET, including demo data, must never replace edits made while loading.
        if (!pending && body.snapshot) {
          hydrate(body.snapshot);
          latest = JSON.stringify(snapshot());
        }
        if (readOnly) return;
        pending ||= response.status === 404 || !!body.seeded;
        cache();
        if (pending) void flush();
        else status('saved');
      } catch {
        status(cached ? 'local' : pending ? 'failed' : 'unavailable');
      } finally {
        checking = false;
        if (active && !readOnly) importLocalAnswers(workspaceId);
      }
    }
    function retry() {
      if (pending && !cached) cache();
      if (!checked) void load();
      else if (pending) void flush();
    }
    void load();
    if (readOnly) return () => { active = false; };
    const unsubscribeAdvisor = useAdvisorStore.subscribe(persist);
    const unsubscribeArchitecture = useArchitectureStore.subscribe(persist);
    const unsubscribeSettings = useModelSettingsStore.subscribe((state, previous) => {
      if (state.neonDatabaseUrl && state.neonDatabaseUrl !== previous.neonDatabaseUrl) {
        pending = true;
        cache();
        retry();
      }
    });
    function hidden() {
      if (document.visibilityState === 'hidden') void flush();
    }
    function deleted(event: StorageEvent) {
      if (event.newValue !== null || event.key !== accountStorageKey(snapshotKey(workspaceId))) return;
      stop();
      window.location.assign('/dashboard#workspaces');
    }
    window.addEventListener('online', retry);
    window.addEventListener('storage', deleted);
    document.addEventListener('visibilitychange', hidden);
    function stop() {
      active = false;
      clearTimeout(timer);
      unsubscribeAdvisor();
      unsubscribeArchitecture();
      unsubscribeSettings();
      window.removeEventListener('online', retry);
      window.removeEventListener('storage', deleted);
      document.removeEventListener('visibilitychange', hidden);
    }
    return () => {
      void flush();
      stop();
    };
  }, [initialTab, startUseCaseJourney, readOnly]);
  return null;
}
