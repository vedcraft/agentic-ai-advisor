// SPDX-License-Identifier: Apache-2.0
// Dashboard list of saved workspaces, merged from browser storage and the database.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useState } from 'react';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';

type Workspace = { id: string; name: string; industry: string; tailored?: boolean; updatedAt?: string; remote?: boolean; localOnly?: boolean };
const ID_KEY = 'agentic-ai-advisor:workspace-id:v1';
const PREFIX = 'agentic-ai-advisor:workspace:';

/** Workspaces kept in this browser. One unreadable entry does not hide the others. */
function readLocal(): { found: Workspace[]; lastId: string } {
  const found: Workspace[] = [];
  let lastId = '';
  try {
    const prefix = accountStorageKey(PREFIX);
    lastId = localStorage.getItem(accountStorageKey(ID_KEY)) ?? '';
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      try {
        const advisor = JSON.parse(localStorage.getItem(key) || 'null')?.advisor;
        if (advisor) found.push({ id: key.slice(prefix.length), name: advisor.orgName || 'Untitled workspace', industry: advisor.industry || 'Generic', tailored: advisor.recommendationStatus === 'ready' });
      } catch { /* Skip this entry. */ }
    }
  } catch { /* The dashboard remains usable without local storage. */ }
  return { found, lastId };
}

/** The last opened workspace first, then the most recently saved. */
function sorted(list: Workspace[], lastId: string) {
  return [...list].sort((a, b) => Number(b.id === lastId) - Number(a.id === lastId) || (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '') || a.name.localeCompare(b.name));
}

export function WorkspaceManager() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [lastId, setLastId] = useState('');
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    queueMicrotask(() => {
      const { found, lastId: last } = readLocal();
      setLastId(last);
      setWorkspaces(sorted(found, last));
      // Add workspaces saved to the account from another browser, and the time each one was saved.
      void fetch('/api/workspaces', { headers: sessionAiKeyHeaders('storage') }).then(async (response) => {
        // Without a database, workspaces are kept in this browser only.
        if (response.status === 503 && (await response.clone().json()).available === false) return;
        if (!response.ok) throw new Error();
        const saved = (await response.json() as { workspaces: Workspace[] }).workspaces;
        const remote = new Map(saved.map((workspace) => [workspace.id.toLowerCase(), workspace]));
        const local = found.map((workspace) => ({ ...workspace, updatedAt: remote.get(workspace.id.toLowerCase())?.updatedAt, localOnly: !remote.has(workspace.id.toLowerCase()) }));
        found.forEach(({ id }) => remote.delete(id.toLowerCase()));
        setWorkspaces(sorted([...local, ...[...remote.values()].map((workspace) => ({ ...workspace, remote: true }))], last));
      }).catch(() => setError('Could not load the workspaces saved to your account. Those in this browser are shown. Reload to try again.')).finally(() => setLoading(false));
    });
  }, []);
  const open = async (id: string, url: string, remote = false) => {
    setError('');
    setOpeningId(id);
    if (remote) {
      // Copy it to this browser first: the workspace page saves its defaults over a workspace it has no copy of.
      try {
        const response = await fetch('/api/workspaces/' + id + '?kind=advisor', { headers: sessionAiKeyHeaders('storage') });
        const { snapshot } = await response.json() as { snapshot?: { advisor?: unknown } };
        if (!response.ok || !snapshot?.advisor) throw new Error();
        localStorage.setItem(accountStorageKey(PREFIX + id), JSON.stringify(snapshot));
      } catch {
        setError('Could not open this workspace. Try again.');
        setOpeningId('');
        return;
      }
    }
    try { localStorage.setItem(accountStorageKey(ID_KEY), id); } catch { /* The current tab still opens. */ }
    window.location.assign(url);
  };
  // The browser's Back button can restore this page as it was left.
  useEffect(() => {
    const restored = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload(); };
    window.addEventListener('pageshow', restored);
    return () => window.removeEventListener('pageshow', restored);
  }, []);

  return <section id="workspaces" aria-labelledby="workspaces-heading" className="mt-10 scroll-mt-20 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="workspaces-heading" className="font-[family-name:var(--font-heading)] text-xl font-semibold">Your workspaces</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Each one keeps its own inputs, business cases and decisions. The use case and maturity journeys above use the one you opened last.</p>
      </div>
      <button type="button" disabled={Boolean(openingId)} onClick={() => void open(crypto.randomUUID(), '/workspace?journey=use-cases')} className="min-h-10 rounded-full bg-[var(--color-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-signal-dark)] disabled:opacity-60">New workspace</button>
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-[var(--color-warning)]">{error}</p>}
    {workspaces.length > 0 && <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{workspaces.map((workspace) => <li key={workspace.id}>
      <button type="button" disabled={Boolean(openingId)} onClick={() => void open(workspace.id, '/workspace', workspace.remote)} className={`flex h-full w-full flex-col rounded-xl border bg-[var(--color-background)] p-4 text-left hover:border-[var(--color-primary)] disabled:opacity-60 ${workspace.id === lastId ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>
        <span className="flex w-full items-start justify-between gap-2"><span className="min-w-0 break-words text-sm font-semibold">{workspace.name}</span>{workspace.id === lastId && <span className="flex-none rounded-full bg-[var(--color-primary-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--color-primary)]">Last opened</span>}</span>
        <span className="mt-1 text-xs text-[var(--color-text-secondary)]">{workspace.industry} · {workspace.tailored ? 'Tailored cases' : 'Reference cases'}</span>
        {workspace.updatedAt && <span className="mt-1 text-xs text-[var(--color-text-secondary)]">Saved {new Date(workspace.updatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>}
        {workspace.localOnly && <span className="mt-1 text-xs text-[var(--color-text-secondary)]">In this browser only</span>}
        <span className="mt-auto pt-3 text-sm font-semibold text-[var(--color-primary)]">{openingId === workspace.id ? 'Opening…' : <>Continue <span aria-hidden="true">→</span></>}</span>
      </button>
    </li>)}</ul>}
    {loading ? <p role="status" className="mt-4 text-sm text-[var(--color-text-secondary)]">Loading saved workspaces…</p>
      : !workspaces.length && !error && <p className="mt-4 text-sm text-[var(--color-text-secondary)]">No workspaces yet. Choose New workspace to start your first one.</p>}
  </section>;
}
