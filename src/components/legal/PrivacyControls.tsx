// SPDX-License-Identifier: Apache-2.0
// The "Your data" screen: export and delete account and browser data.
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { accountStorageKey } from '@/lib/account-storage';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';

const card = 'mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6';

// Kept after a partial deletion so that a retry can still name every workspace.
const RETRY_IDS = 'deletion-retry-ids';
const NOTICE = 'vedcraft:deletion-notice';

/** This account's entries in browser storage, with the workspace IDs found in them. */
function browserData() {
  const prefix = accountStorageKey('');
  const entries: Record<string, string> = {};
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith(prefix)) entries[key.slice(prefix.length)] = localStorage.getItem(key) ?? '';
  }
  // IDs appear in key names, and as the value of the current-workspace keys.
  const text = Object.entries(entries).map(([key, value]) => key + (key.includes('-id:') || key === RETRY_IDS ? ' ' + value : '')).join(' ');
  const clientIds = [...new Set(text.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi) ?? [])];
  return { prefix, entries, clientIds };
}

function clearBrowserData(prefix: string) {
  Object.keys(localStorage).filter((key) => key.startsWith(prefix)).forEach((key) => localStorage.removeItem(key));
}

const headers = () => ({ 'Content-Type': 'application/json', ...sessionAiKeyHeaders('storage'), ...sessionAiKeyHeaders('memory') });

export function PrivacyControls() {
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [partial, setPartial] = useState(false);

  // Shown after the reload that follows a partial deletion.
  useEffect(() => {
    queueMicrotask(() => {
      const notice = sessionStorage.getItem(NOTICE);
      if (!notice) return;
      sessionStorage.removeItem(NOTICE);
      setMessage(notice);
      setPartial(true);
    });
  }, []);

  const finish = () => {
    clearBrowserData(accountStorageKey(''));
    window.location.assign('/auth/logout');
  };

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
      if (Array.isArray(data.warnings) && data.warnings.length) setMessage(`Your download is incomplete. ${data.warnings.join(' ')}`);
    } catch { setMessage('Your data could not be exported. Try again later.'); }
    setBusy(false);
  };

  const remove = async () => {
    setBusy(true);
    setMessage('');
    try {
      const { prefix, clientIds } = browserData();
      const response = await fetch('/api/account/data', { method: 'DELETE', headers: headers(), body: JSON.stringify({ clientIds, confirm }) });
      const body = await response.json().catch(() => null) as { complete?: boolean; appDataRemoved?: boolean; results?: { store: string; status: string }[] } | null;
      if (response.ok && body?.complete) { finish(); return; }
      const failed = body?.results?.filter((result) => result.status === 'failed').map((result) => result.store).join(', ');
      const needsKey = body?.results?.some((result) => result.status === 'needs key');
      const notice = ['Deletion did not finish.', failed && `Failed: ${failed}.`,
        needsKey && 'Memory saved with your own Mem0 key was not deleted: enter that key in Settings and delete again, or delete it in your Mem0 account.',
        'If you connected your own database or key, enter it in Settings again before retrying, or contact us as described in the Privacy Policy.'].filter(Boolean).join(' ');
      if (body?.appDataRemoved) {
        // Drop the local copies and reload, so nothing in this tab can upload the deleted data again.
        clearBrowserData(prefix);
        localStorage.setItem(accountStorageKey(RETRY_IDS), JSON.stringify(clientIds));
        sessionStorage.setItem(NOTICE, notice);
        window.location.reload();
        return;
      }
      setMessage(notice);
    } catch { setMessage('Deletion failed. Check your connection and try again.'); }
    setBusy(false);
  };

  return (
    <main className="min-h-screen bg-[var(--color-surface)] px-6 py-10 text-[var(--color-text-primary)]">
      <div className="mx-auto max-w-2xl">
        <p className="text-sm"><Link href="/dashboard" className="underline">← Back to the app</Link></p>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-semibold">Your data</h1>
        <p className="mt-3 text-sm text-[var(--color-text-secondary)]">Read the <Link href="/privacy" className="underline">Privacy Policy</Link> and <Link href="/terms" className="underline">Terms and Conditions</Link>. If you connected your own database, or a Mem0 key that is not saved to your account, enter it in Settings first so that it is included.</p>
        <section className={card}>
          <h2 className="font-semibold">Download a copy</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">A JSON file of your stored workspaces, conversations, memory, edited prompts and acceptance record. It lists which API keys you have saved, but not the keys themselves.</p>
          <button type="button" disabled={busy} onClick={download} className="mt-4 rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold disabled:opacity-50">Download my data</button>
        </section>
        <section className={card}>
          <h2 className="font-semibold">Delete my data</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Permanently removes your workspaces, conversations, memory, edited prompts, saved API keys and email from the application database, and this browser’s copies. It cannot be undone. Memory saved in another browser before this option existed may not be found: contact us to have it removed. Your sign-in account and third-party logs are not removed here; see the Privacy Policy. Close other tabs first, and clear site data on your other devices.</p>
          <label className="mt-4 block text-sm">Type DELETE to confirm
            <input value={confirm} onChange={(event) => setConfirm(event.target.value)} className="mt-1.5 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5" />
          </label>
          <button type="button" disabled={busy || confirm !== 'DELETE'} onClick={remove} className="mt-4 rounded-lg bg-[var(--color-destructive)] px-4 py-2.5 text-sm font-semibold text-[var(--color-destructive-foreground)] disabled:opacity-50">{busy ? 'Working…' : 'Delete my data'}</button>
        </section>
        {message && <p role="alert" className="mt-4 text-sm font-medium text-[var(--color-destructive)]">{message}</p>}
        {partial && <button type="button" onClick={finish} className="mt-3 text-sm underline">Clear this browser and log out without retrying</button>}
      </div>
    </main>
  );
}
