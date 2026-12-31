// SPDX-License-Identifier: Apache-2.0
// Loads and autosaves the advisor workspace. A new store field must be listed in `snapshot()` to survive a reload.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useRef } from 'react';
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

async function saveRemote(id: string, data: string) {
  try {
    const response = await fetch('/api/workspaces/' + id + '?kind=advisor', {
      method: 'PUT', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('storage') },
      body: JSON.stringify({ snapshot: JSON.parse(data) }),
    });
    if (response.ok && localStorage.getItem(accountStorageKey(snapshotKey(id))) === data) {
      localStorage.removeItem(pendingKey(id));
    }
  } catch { /* Retry from the local copy on the next visit. */ }
}

/** `readOnly` loads the saved workspace into the store without ever writing one. */
export function WorkspacePersistence({ initialTab, startUseCaseJourney = false, readOnly = false }: { initialTab?: TabId; startUseCaseJourney?: boolean; readOnly?: boolean }) {
  const remoteChecked = useRef(false);
  useEffect(() => {
    remoteChecked.current = false;
    let active = true;
    const hydrate = (id: string, advisor: Partial<AppState>) => {
      useAdvisorStore.getState().hydrateWorkspace(id, advisor);
      if (startUseCaseJourney) useAdvisorStore.getState().startJourney();
      // The tab in the link wins over the screen the workspace was saved on.
      else if (initialTab) { useAdvisorStore.getState().exitJourney(); useAdvisorStore.getState().setTab(initialTab); }
    };
    const load = async () => {
      const current = useAdvisorStore.getState();
      let id = '';
      let saved: SavedWorkspace | null = null;
      try {
        id = current.workspaceId || localStorage.getItem(accountStorageKey(ID_KEY)) || crypto.randomUUID();
        localStorage.setItem(accountStorageKey(ID_KEY), id);
        saved = JSON.parse(localStorage.getItem(accountStorageKey(snapshotKey(id))) || 'null') as SavedWorkspace | null;
      } catch { id = crypto.randomUUID(); }
      if (active && !current.workspaceHydrated) hydrate(id, saved?.advisor || {});
      if (saved?.architecture && active && !current.workspaceHydrated) useArchitectureStore.setState({ selections: saved.architecture });
      try {
        const response = await fetch('/api/workspaces/' + id + '?kind=advisor', { headers: sessionAiKeyHeaders('storage') });
        if (!active) return;
        if (!response.ok && response.status !== 404) return;
        const body = response.ok ? await response.json() as { snapshot?: SavedWorkspace; seeded?: boolean } : {};
        if (!active) return;
        remoteChecked.current = true;
        // A seeded demo scenario replaces the defaults, even if the page already marked them as unsaved.
        if (!body.seeded && (response.status === 404 || hasPendingSave(id))) {
          if (!readOnly) void saveRemote(id, JSON.stringify(snapshot()));
          return;
        }
        if (body.snapshot?.advisor) hydrate(id, body.snapshot.advisor);
        if (body.snapshot?.architecture) useArchitectureStore.setState({ selections: body.snapshot.architecture });
      } catch { /* Browser snapshot remains available. */ }
      finally {
        if (active && !readOnly) importLocalAnswers(id);
      }
    };
    void load();
    return () => { active = false; };
  }, [initialTab, startUseCaseJourney, readOnly]);

  useEffect(() => {
    if (readOnly) return;
    let last = '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    const persist = (edited = true) => {
      const id = useAdvisorStore.getState().workspaceId;
      if (!id) return;
      const data = JSON.stringify(snapshot());
      if (data === last) return;
      last = data;
      try {
        localStorage.setItem(accountStorageKey(snapshotKey(id)), data);
        if (edited) localStorage.setItem(pendingKey(id), '1');
      } catch { /* Continue in memory. */ }
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (remoteChecked.current && hasPendingSave(id)) void saveRemote(id, data);
      }, 700);
    };
    const unsubscribeAdvisor = useAdvisorStore.subscribe(() => persist());
    const unsubscribeArchitecture = useArchitectureStore.subscribe(() => persist());
    const unsubscribeSettings = useModelSettingsStore.subscribe((state, previous) => {
      if (state.neonDatabaseUrl && state.neonDatabaseUrl !== previous.neonDatabaseUrl) {
        remoteChecked.current = true;
        const id = useAdvisorStore.getState().workspaceId;
        if (id) void fetch('/api/workspaces/' + id + '?kind=advisor', { method: 'PUT', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('storage') }, body: JSON.stringify({ snapshot: snapshot() }) }).catch(() => undefined);
      }
    });
    persist(false);
    // Deleted in another tab: leave, so this one cannot save it again.
    const deleted = (event: StorageEvent) => {
      const id = useAdvisorStore.getState().workspaceId;
      if (!id || event.newValue !== null || event.key !== accountStorageKey(snapshotKey(id))) return;
      stop();
      window.location.assign('/dashboard#workspaces');
    };
    window.addEventListener('storage', deleted);
    const stop = () => { clearTimeout(timer); unsubscribeAdvisor(); unsubscribeArchitecture(); unsubscribeSettings(); window.removeEventListener('storage', deleted); };
    return stop;
  }, [readOnly]);
  return null;
}
