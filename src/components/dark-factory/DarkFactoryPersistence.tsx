// SPDX-License-Identifier: Apache-2.0
// Loads and saves factory state: browser storage first, database when configured.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect } from 'react';
import { darkFactorySnapshot, useDarkFactoryStore } from '@/store/dark-factory-store';
import type { DarkFactorySnapshot } from '@/types/dark-factory';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';

const STORAGE_KEY = 'agentic-ai-advisor:software-factory:v1';
const ID_KEY = 'agentic-ai-advisor:software-factory-id:v1';

export async function saveDarkFactoryWorkspace(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const state = useDarkFactoryStore.getState();
  state.setPersistenceStatus('saving');
  try {
    localStorage.setItem(accountStorageKey(STORAGE_KEY), JSON.stringify(darkFactorySnapshot()));
    if (state.workspaceId) {
      void fetch('/api/workspaces/' + state.workspaceId + '?kind=factory', {
        method: 'PUT', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('storage') },
        body: JSON.stringify({ snapshot: darkFactorySnapshot() }),
      }).catch(() => undefined);
    }
    state.setPersistenceStatus('saved');
    return true;
  } catch {
    state.setPersistenceStatus('error');
    return false;
  }
}

export function DarkFactoryPersistence() {
  const hydrated = useDarkFactoryStore((state) => state.hydrated);
  useEffect(() => {
    if (hydrated) return;
    let id = crypto.randomUUID();
    try {
      id = localStorage.getItem(accountStorageKey(ID_KEY)) || id;
      localStorage.setItem(accountStorageKey(ID_KEY), id);
      const stored = localStorage.getItem(accountStorageKey(STORAGE_KEY));
      const snapshot = stored ? JSON.parse(stored) as Partial<DarkFactorySnapshot> : {};
      useDarkFactoryStore.getState().hydrate(id, snapshot);
    } catch {
      useDarkFactoryStore.getState().hydrate(id, {});
    }
    void fetch('/api/workspaces/' + id + '?kind=factory', { headers: sessionAiKeyHeaders('storage') }).then(async (response) => {
      if (!response.ok) return;
      const body = await response.json() as { snapshot?: Partial<DarkFactorySnapshot> };
      if (body.snapshot) useDarkFactoryStore.getState().hydrate(id, body.snapshot);
    }).catch(() => undefined);
  }, [hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    let lastSnapshot = JSON.stringify(darkFactorySnapshot());
    const unsubscribe = useDarkFactoryStore.subscribe(() => {
      const currentSnapshot = JSON.stringify(darkFactorySnapshot());
      if (currentSnapshot === lastSnapshot) return;
      lastSnapshot = currentSnapshot;
      window.setTimeout(() => { void saveDarkFactoryWorkspace(); }, 0);
    });
    return unsubscribe;
  }, [hydrated]);
  return null;
}
