'use client';

import Link from 'next/link';
import { useState } from 'react';
import { accountStorageKey } from '@/lib/account-storage';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';

const card = 'mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6';

/** This account's entries in browser storage, with the workspace IDs found in them. */
function browserData() {
  const prefix = accountStorageKey('');
  const entries: Record<string, string> = {};
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith(prefix)) entries[key.slice(prefix.length)] = localStorage.getItem(key) ?? '';
  }
  // IDs appear in key names, and as the value of the current-workspace keys.
  const text = Object.entries(entries).map(([key, value]) => key + (key.includes('-id:') ? ' ' + value : '')).join(' ');
  const clientIds = [...new Set(text.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi) ?? [])];
  return { prefix, entries, clientIds };
}

const headers = () => ({ 'Content-Type': 'application/json', ...sessionAiKeyHeaders('storage'), ...sessionAiKeyHeaders('memory') });

export function PrivacyControls() {
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const download = async () => {
    setBusy(true);
    setMessage('');
    try {
      const { entries, clientIds } = browserData();
      const response = await fetch('/api/account/data', { method: 'POST', headers: headers(), body: JSON.stringify({ clientIds }) });
      if (!response.ok) throw new Error();
      const data = await response.json() as Record<string, unknown>;
      const url = URL.createObjectURL(new Blob([JSON.stringify({ ...data, browserStorage: entries }, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'vedcraft-my-data.json';
      link.click();
      URL.revokeObjectURL(url);
    } catch { setMessage('Your data could not be exported. Try again later.'); }
    setBusy(false);
  };

  const remove = async () => {
    setBusy(true);
    setMessage('');
    try {
      const { prefix, clientIds } = browserData();
      const response = await fetch('/api/account/data', { method: 'DELETE', headers: headers(), body: JSON.stringify({ clientIds, confirm }) });
      const body = await response.json().catch(() => null) as { complete?: boolean; results?: { store: string; status: string }[] } | null;
      if (response.ok && body?.complete) {
        Object.keys(localStorage).filter((key) => key.startsWith(prefix)).forEach((key) => localStorage.removeItem(key));
        window.location.assign('/auth/logout');
        return;
      }
      // Browser data is kept so that a retry can still identify every workspace.
      const failed = body?.results?.filter((result) => result.status === 'failed').map((result) => result.store).join(', ');
      setMessage(`Deletion did not finish${failed ? ` for: ${failed}` : ''}. Try again, or contact us as described in the Privacy Policy.`);
    } catch { setMessage('Deletion failed. Check your connection and try again.'); }
    setBusy(false);
  };

  return (
    <main className="min-h-screen bg-[var(--color-surface)] px-6 py-10 text-[var(--color-text-primary)]">
      <div className="mx-auto max-w-2xl">
        <p className="text-sm"><Link href="/dashboard" className="underline">← Back to the app</Link></p>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-semibold">Your data</h1>
        <p className="mt-3 text-sm text-[var(--color-text-secondary)]">Read the <Link href="/privacy" className="underline">Privacy Policy</Link> and <Link href="/terms" className="underline">Terms and Conditions</Link>. If you connected your own database or Mem0 key, enter it in Settings first so that it is included.</p>
        <section className={card}>
          <h2 className="font-semibold">Download a copy</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">A JSON file of your stored workspaces, conversations, memory and acceptance record.</p>
          <button type="button" disabled={busy} onClick={download} className="mt-4 rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold disabled:opacity-50">Download my data</button>
        </section>
        <section className={card}>
          <h2 className="font-semibold">Delete my data</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Permanently removes your workspaces, conversations, memory and email from the application database, and this browser’s copies. It cannot be undone. Your sign-in account and third-party logs are not removed here; see the Privacy Policy. Close other tabs first, and clear site data on your other devices.</p>
          <label className="mt-4 block text-sm">Type DELETE to confirm
            <input value={confirm} onChange={(event) => setConfirm(event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5" />
          </label>
          <button type="button" disabled={busy || confirm !== 'DELETE'} onClick={remove} className="mt-4 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Working…' : 'Delete my data'}</button>
        </section>
        {message && <p role="alert" className="mt-4 text-sm text-red-600">{message}</p>}
      </div>
    </main>
  );
}
