// SPDX-License-Identifier: Apache-2.0
// Organizational context for software delivery, kept in Mem0 and recalled by each POD stage.
'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { appPath } from '@/lib/app-path';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { useModelSettingsStore } from '@/store/model-settings-store';

type Entry = { id: string; text: string };
const kinds = ['Policy', 'Best practice', 'Standard'];
const problems: Record<string, string> = {
  disabled: 'Add a Mem0 API key in Settings to use organizational context.',
  unavailable: 'Mem0 could not be reached. Try Refresh.',
  'project-mismatch': 'The Mem0 key does not belong to the configured project.',
  demo: 'Demo accounts cannot save organizational context.',
};
const fieldClass = 'w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5 text-[12px]';

export function OrgContextCard() {
  const loaded = useModelSettingsStore((state) => state.loaded);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState('loading');
  const [kind, setKind] = useState(kinds[0]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const call = (method = 'GET', query = '', body?: object) => fetch(appPath(`/api/software-ai-factory/org-context${query}`), { method, headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('memory') }, body: body && JSON.stringify(body) });
  const refresh = useCallback(async () => {
    try {
      const response = await fetch(appPath('/api/software-ai-factory/org-context'), { headers: sessionAiKeyHeaders('memory') });
      const result = await response.json() as { status?: string; entries?: Entry[] };
      setStatus(result.status ?? 'unavailable');
      setEntries(result.entries ?? []);
    } catch { setStatus('unavailable'); }
  }, []);
  useEffect(() => { if (loaded) queueMicrotask(() => void refresh()); }, [loaded, refresh]);

  const change = async (request: () => Promise<Response>, done: string) => {
    setBusy(true); setMessage('');
    try {
      const response = await request();
      if (!response.ok) throw new Error(((await response.json()) as { error?: string }).error ?? 'The request failed.');
      setMessage(done);
      await refresh();
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'The request failed.'); }
    finally { setBusy(false); }
  };
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    void change(async () => { const response = await call('POST', '', { text: `${kind}: ${text.trim()}` }); if (response.ok) setText(''); return response; }, 'Saved. Mem0 can take a few seconds to list it; use Refresh.');
  };

  return <Card id="context" className="scroll-mt-5 border-[var(--color-border)] bg-white"><CardHeader><CardTitle className="text-[17px]">Organizational context <span className="ml-1 text-[11px] font-normal text-[var(--color-text-muted)]">{entries.length}</span></CardTitle></CardHeader><CardContent>
    <p className="text-[11px] leading-5 text-[var(--color-text-secondary)]">Software delivery policies and practices, private to your account and stored in Mem0. Each stage recalls the most relevant entries and sends them to the model.</p>
    {problems[status] ? <p className="mt-3 text-[11px] text-[var(--color-warning)]">{problems[status]}</p> : <form onSubmit={add} className="mt-3 space-y-2">
      <select aria-label="Type" className={fieldClass} value={kind} onChange={(event) => setKind(event.target.value)}>{kinds.map((item) => <option key={item}>{item}</option>)}</select>
      <textarea aria-label="Context text" className={fieldClass} rows={3} maxLength={900} value={text} onChange={(event) => setText(event.target.value)} placeholder="All services must log access to personal data." />
      <button type="submit" disabled={busy || text.trim().length < 5} className="rounded-full bg-[var(--color-primary)] px-4 py-2 text-[11px] font-semibold text-white disabled:opacity-40">Save to memory</button>
    </form>}
    {message && <p role="status" className="mt-2 text-[11px]">{message}</p>}
    <ul className="mt-3 space-y-2">{entries.map((entry) => <li key={entry.id} className="rounded-lg border border-[var(--color-border)] p-3 text-[11px] leading-5"><p className="whitespace-pre-wrap">{entry.text}</p><button type="button" disabled={busy} onClick={() => void change(() => call('DELETE', `?id=${encodeURIComponent(entry.id)}`), 'Deleted.')} className="mt-1 text-[10px] font-semibold underline">Delete</button></li>)}</ul>
    <button type="button" onClick={() => void refresh()} className="mt-3 text-[11px] font-semibold underline">Refresh</button>
  </CardContent></Card>;
}
