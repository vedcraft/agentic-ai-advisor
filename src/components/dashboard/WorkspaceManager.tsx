// SPDX-License-Identifier: Apache-2.0
// Dashboard list of saved workspaces, merged from browser storage and the database.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useState } from 'react';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';

type Workspace = { id: string; name: string; industry: string; remote?: boolean };
const ID_KEY = 'agentic-ai-advisor:workspace-id:v1';
const PREFIX = 'agentic-ai-advisor:workspace:';

export function WorkspaceManager() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    queueMicrotask(() => {
      const found: Workspace[] = [];
      try {
        for (let index = 0; index < localStorage.length; index += 1) {
          const key = localStorage.key(index);
          if (!key?.startsWith(accountStorageKey(PREFIX))) continue;
          const saved = JSON.parse(localStorage.getItem(key) || 'null') as { advisor?: { orgName?: string; industry?: string } } | null;
          if (saved?.advisor) found.push({ id: key.slice(accountStorageKey(PREFIX).length), name: saved.advisor.orgName || 'Untitled workspace', industry: saved.advisor.industry || 'Generic' });
        }
      } catch { /* The dashboard remains usable without local storage. */ }
      setWorkspaces(found);
      // Add workspaces saved to the account from another browser.
      void fetch('/api/workspaces', { headers: sessionAiKeyHeaders('storage') }).then(async (response) => {
        if (!response.ok) return;
        const saved = (await response.json() as { workspaces: Workspace[] }).workspaces;
        const local = new Set(found.map(({ id }) => id.toLowerCase()));
        setWorkspaces([...found, ...saved.filter(({ id }) => !local.has(id)).map((workspace) => ({ ...workspace, remote: true }))]);
      }).catch(() => undefined);
    });
  }, []);
  const open = async (id: string, remote = false) => {
    if (remote) {
      // Copy it to this browser first: the workspace page saves its defaults over a workspace it has no copy of.
      setError('');
      try {
        const response = await fetch('/api/workspaces/' + id + '?kind=advisor', { headers: sessionAiKeyHeaders('storage') });
        const { snapshot } = await response.json() as { snapshot?: { advisor?: unknown } };
        if (!response.ok || !snapshot?.advisor) throw new Error();
        localStorage.setItem(accountStorageKey(PREFIX + id), JSON.stringify(snapshot));
      } catch {
        setError('Could not open this workspace. Try again.');
        return;
      }
    }
    try { localStorage.setItem(accountStorageKey(ID_KEY), id); } catch { /* The current tab still opens. */ }
    window.location.assign('/workspace?tab=case');
  };
  return <section className="mt-10 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Saved scenarios</p><h2 className="mt-2 font-[family-name:var(--font-heading)] text-xl font-semibold">Your workspaces</h2></div><button type="button" onClick={() => void open(crypto.randomUUID())} className="rounded-full bg-[var(--color-primary)] px-4 py-2.5 text-xs font-semibold text-white">New workspace</button></div>
    {workspaces.length ? <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{workspaces.map((workspace) => <button type="button" key={workspace.id} onClick={() => void open(workspace.id, workspace.remote)} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-left hover:border-[var(--color-primary)]"><span className="block text-sm font-semibold">{workspace.name}</span><span className="mt-1 block text-xs text-[var(--color-text-secondary)]">{workspace.industry} · Continue workspace →</span></button>)}</div> : <p className="mt-4 text-xs text-[var(--color-text-secondary)]">Your first scenario will appear here after you open the advisor.</p>}
    {error && <p role="alert" className="mt-3 text-xs text-[var(--color-warning)]">{error}</p>}
  </section>;
}
