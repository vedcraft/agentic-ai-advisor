'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useState } from 'react';

type Workspace = { id: string; name: string; industry: string };
const ID_KEY = 'agentic-ai-advisor:workspace-id:v1';
const PREFIX = 'agentic-ai-advisor:workspace:';

export function WorkspaceManager() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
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
    });
  }, []);
  const open = (id: string) => {
    try { localStorage.setItem(accountStorageKey(ID_KEY), id); } catch { /* The current tab still opens. */ }
    window.location.assign('/workspace?tab=case');
  };
  return <section className="mt-10 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Saved scenarios</p><h2 className="mt-2 font-[family-name:var(--font-heading)] text-xl font-semibold">Your workspaces</h2></div><button type="button" onClick={() => open(crypto.randomUUID())} className="rounded-full bg-[var(--color-primary)] px-4 py-2.5 text-xs font-semibold text-white">New workspace</button></div>
    {workspaces.length ? <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{workspaces.map((workspace) => <button type="button" key={workspace.id} onClick={() => open(workspace.id)} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-left hover:border-[var(--color-primary)]"><span className="block text-sm font-semibold">{workspace.name}</span><span className="mt-1 block text-xs text-[var(--color-text-secondary)]">{workspace.industry} · Continue workspace →</span></button>)}</div> : <p className="mt-4 text-xs text-[var(--color-text-secondary)]">Your first scenario will appear here after you open the advisor.</p>}
  </section>;
}
