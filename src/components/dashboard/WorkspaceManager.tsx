// SPDX-License-Identifier: Apache-2.0
// Dashboard list of saved workspaces, merged from browser storage and the database, with the dialogs to start and delete one.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import Link from 'next/link';
import { create } from 'zustand';
import { INDUSTRIES, INDUSTRY_PRESETS } from '@/data';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { useAdvisorStore } from '@/store/advisor-store';
import { useArchitectureStore } from '@/store/architecture-store';

type Workspace = { id: string; name: string; industry: string; tailored?: boolean; updatedAt?: string; remote?: boolean; localOnly?: boolean };
const ID_KEY = 'agentic-ai-advisor:workspace-id:v1';
const PREFIX = 'agentic-ai-advisor:workspace:';
const USE_CASES = '/workspace?journey=use-cases';
const dialogStyle = 'm-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 text-[var(--color-text-primary)] shadow-2xl backdrop:bg-black/50';
const secondary = 'min-h-10 rounded-full border border-[var(--color-border)] px-4 text-sm font-semibold hover:bg-[var(--color-surface-alt)] disabled:opacity-60';
const primary = 'min-h-10 rounded-full bg-[var(--color-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--color-signal-dark)] disabled:opacity-60';
const field = 'mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-sm font-normal';

/** Which start dialog is open: pick any workspace, or set up a new one. */
const useStartDialog = create<{ mode: '' | 'choose' | 'new' }>(() => ({ mode: '' }));

/** A journey card. Building use cases first asks which workspace to use. */
export function JourneyLink(props: ComponentProps<typeof Link>) {
  if (props.href !== USE_CASES) return <Link {...props} />;
  return <Link {...props} aria-haspopup="dialog" onClick={(event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    useStartDialog.setState({ mode: 'choose' });
  }} />;
}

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
  const [notice, setNotice] = useState('');
  const mode = useStartDialog((state) => state.mode);
  const [choice, setChoice] = useState('');
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [removing, setRemoving] = useState<Workspace | null>(null);
  const [deleting, setDeleting] = useState(false);
  const startDialog = useRef<HTMLDialogElement>(null);
  const removeDialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (mode) startDialog.current?.showModal(); }, [mode]);
  useEffect(() => { if (removing) removeDialog.current?.showModal(); }, [removing]);
  useEffect(() => () => useStartDialog.setState({ mode: '' }), []);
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
  const selected = mode === 'new' || !workspaces.length ? 'new' : choice || workspaces[0].id;
  const start = () => {
    const existing = workspaces.find(({ id }) => id === selected);
    if (existing) { void open(existing.id, USE_CASES, existing.remote); return; }
    const id = crypto.randomUUID();
    try {
      localStorage.setItem(accountStorageKey(PREFIX + id), JSON.stringify({ advisor: { orgName: name.trim(), industry, maturityLevels: INDUSTRY_PRESETS[industry]?.levels } }));
    } catch { setError('Your browser blocked saving the new workspace. Allow site storage and try again.'); return; }
    void open(id, USE_CASES);
  };
  const remove = async () => {
    if (!removing) return;
    const { id, name: removed } = removing;
    setError('');
    setNotice('');
    setDeleting(true);
    try {
      const response = await fetch('/api/workspaces/' + id + '?kind=advisor', { method: 'DELETE', headers: { ...sessionAiKeyHeaders('storage'), ...sessionAiKeyHeaders('memory') } });
      if (!response.ok) throw new Error();
      const { memoryDeleted } = await response.json() as { memoryDeleted: boolean };
      // Forget it in memory first, so that nothing on this page saves it again.
      if (useAdvisorStore.getState().workspaceId === id) {
        useAdvisorStore.setState(useAdvisorStore.getInitialState(), true);
        useArchitectureStore.setState({ selections: [], selectedLayerNum: null });
      }
      try {
        const account = accountStorageKey('');
        for (const key of Object.keys(localStorage)) if (key.startsWith(account) && key.endsWith(':' + id)) localStorage.removeItem(key);
        if (localStorage.getItem(accountStorageKey(ID_KEY)) === id) localStorage.removeItem(accountStorageKey(ID_KEY));
      } catch { /* Storage is blocked, so there is no copy in it. */ }
      setWorkspaces((list) => list.filter((workspace) => workspace.id !== id));
      setNotice(`“${removed}” was deleted.${memoryDeleted ? '' : ' Memory saved with a Mem0 key that is no longer set was not deleted. Delete it in your Mem0 account.'}`);
      removeDialog.current?.close();
      heading.current?.focus();
    } catch {
      setError('The workspace was not fully deleted. Check your connection and try again.');
    } finally { setDeleting(false); }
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
        <h2 id="workspaces-heading" ref={heading} tabIndex={-1} className="outline-none font-[family-name:var(--font-heading)] text-xl font-semibold">Your workspaces</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Each one keeps its own inputs, business cases and decisions. The maturity journey above uses the one you opened last.</p>
      </div>
      <button type="button" disabled={Boolean(openingId)} aria-haspopup="dialog" onClick={() => useStartDialog.setState({ mode: 'new' })} className={primary}>New workspace</button>
    </div>
    {notice && <p role="status" className="mt-3 text-sm">{notice}</p>}
    {error && !mode && !removing && <p role="alert" className="mt-3 text-sm text-[var(--color-warning)]">{error}</p>}
    {workspaces.length > 0 && <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{workspaces.map((workspace) => <li key={workspace.id} className="flex flex-col">
      <button type="button" disabled={Boolean(openingId)} onClick={() => void open(workspace.id, '/workspace', workspace.remote)} className={`flex w-full flex-1 flex-col rounded-xl border bg-[var(--color-background)] p-4 text-left hover:border-[var(--color-primary)] disabled:opacity-60 ${workspace.id === lastId ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>
        <span className="flex w-full items-start justify-between gap-2"><span className="min-w-0 break-words text-sm font-semibold">{workspace.name}</span>{workspace.id === lastId && <span className="flex-none rounded-full bg-[var(--color-primary-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--color-primary)]">Last opened</span>}</span>
        <span className="mt-1 text-xs text-[var(--color-text-secondary)]">{workspace.industry} · {workspace.tailored ? 'Tailored cases' : 'Reference cases'}</span>
        {workspace.updatedAt && <span className="mt-1 text-xs text-[var(--color-text-secondary)]">Saved {new Date(workspace.updatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>}
        {workspace.localOnly && <span className="mt-1 text-xs text-[var(--color-text-secondary)]">In this browser only</span>}
        <span className="mt-auto pt-3 text-sm font-semibold text-[var(--color-primary)]">{openingId === workspace.id ? 'Opening…' : <>Continue <span aria-hidden="true">→</span></>}</span>
      </button>
      <button type="button" disabled={Boolean(openingId)} aria-haspopup="dialog" aria-label={`Delete ${workspace.name}`} onClick={() => { setError(''); setNotice(''); setRemoving(workspace); }} className="mt-1 min-h-9 self-end rounded-md px-2 text-xs font-semibold text-[var(--color-text-secondary)] underline-offset-4 hover:text-[var(--color-text-primary)] hover:underline disabled:opacity-60">Delete</button>
    </li>)}</ul>}
    {loading ? <p role="status" className="mt-4 text-sm text-[var(--color-text-secondary)]">Loading saved workspaces…</p>
      : !workspaces.length && !error && <p className="mt-4 text-sm text-[var(--color-text-secondary)]">No workspaces yet. Choose New workspace to start your first one.</p>}

    <dialog ref={startDialog} aria-labelledby="start-title" onCancel={(event) => { if (openingId) event.preventDefault(); }} onClose={() => { useStartDialog.setState({ mode: '' }); setError(''); setChoice(''); }} className={dialogStyle}>
      {mode && <form onSubmit={(event) => { event.preventDefault(); start(); }}>
        <h2 id="start-title" className="font-[family-name:var(--font-heading)] text-lg font-semibold">{mode === 'new' ? 'New workspace' : 'Which workspace should these use cases go in?'}</h2>
        {mode === 'choose' && workspaces.length > 0 && <fieldset className="mt-4">
          <legend className="text-sm text-[var(--color-text-secondary)]">An existing workspace starts at step 1 with its saved inputs. Its business cases stay until you generate new ones.</legend>
          <div className="mt-3 max-h-60 space-y-2 overflow-y-auto">{[...workspaces, { id: 'new', name: 'New workspace', industry: 'Start with a name and industry' }].map((workspace) => <label key={workspace.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--color-border)] p-3 text-sm has-checked:border-[var(--color-primary)] has-checked:bg-[var(--color-primary-bg)]">
            <input type="radio" name="workspace" value={workspace.id} checked={selected === workspace.id} onChange={() => setChoice(workspace.id)} className="mt-1" />
            <span className="min-w-0 break-words"><span className="block font-semibold">{workspace.name}{workspace.id === lastId && ' (last opened)'}</span><span className="block text-xs text-[var(--color-text-secondary)]">{workspace.industry}</span></span>
          </label>)}</div>
          {loading && <p role="status" className="mt-2 text-xs text-[var(--color-text-secondary)]">Loading saved workspaces…</p>}
        </fieldset>}
        {selected === 'new' && <div className="mt-4 grid gap-4">
          <label className="text-sm font-semibold">Organization name<input type="text" required pattern=".*\S.*" title="Enter a name" maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g., Northwind Retail Group" className={field} /></label>
          <label className="text-sm font-semibold">Industry<select value={industry} onChange={(event) => setIndustry(event.target.value)} className={field}>{INDUSTRIES.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>}
        {error && <p role="alert" className="mt-3 text-sm text-[var(--color-warning)]">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" disabled={Boolean(openingId)} onClick={() => startDialog.current?.close()} className={secondary}>Cancel</button>
          <button type="submit" disabled={Boolean(openingId)} className={primary}>{openingId ? 'Opening…' : selected === 'new' ? 'Create workspace' : 'Continue'}</button>
        </div>
      </form>}
    </dialog>

    <dialog ref={removeDialog} role="alertdialog" aria-labelledby="remove-title" aria-describedby="remove-warning" onCancel={(event) => { if (deleting) event.preventDefault(); }} onClose={() => { setRemoving(null); setError(''); }} className={dialogStyle}>
      {removing && <>
        <h2 id="remove-title" className="break-words font-[family-name:var(--font-heading)] text-lg font-semibold">Delete “{removing.name}”?</h2>
        <div id="remove-warning" className="mt-3 text-sm leading-6">
          <p className="font-semibold">This permanently deletes all data in this workspace. It cannot be undone.</p>
          <ul className="mt-2 list-disc pl-5 text-[var(--color-text-secondary)]">
            <li>Inputs, business cases and maturity assessment</li>
            <li>Design decisions, tech stack and architecture choices</li>
            <li>Assistant conversations and history</li>
            <li>Memories saved from this workspace</li>
          </ul>
          <p className="mt-2 text-[var(--color-text-secondary)]">Your other workspaces, software factory and settings are kept. If this workspace is open on another device, close it there first, or it may be saved again.</p>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-[var(--color-warning)]">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" disabled={deleting} onClick={() => removeDialog.current?.close()} className={secondary}>Cancel</button>
          <button type="button" disabled={deleting} onClick={() => void remove()} className="min-h-10 rounded-full bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60">{deleting ? 'Deleting…' : 'Delete workspace'}</button>
        </div>
      </>}
    </dialog>
  </section>;
}
