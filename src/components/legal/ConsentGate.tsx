// SPDX-License-Identifier: Apache-2.0
// Blocks the app until the current terms are accepted.
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LEGAL_ENTITY, TERMS_REQUIRED_HEADER, TERMS_VERSION } from '@/lib/legal';

// Readable or usable without accepting: the notices themselves, and data export and deletion.
const OPEN_PATHS = new Set(['/terms', '/privacy', '/account']);

/** Keeps the app, and therefore its autosave, unmounted until the current terms are accepted. */
export function ConsentGate({ accepted, children }: { accepted: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Acceptance can lapse while a tab is open (new terms, or deletion elsewhere): reload to show this dialog.
  useEffect(() => {
    if (!accepted) return;
    const original = window.fetch;
    const watched: typeof fetch = async (...args) => {
      const response = await original(...args);
      if (response.status === 403 && response.headers.has(TERMS_REQUIRED_HEADER)) window.location.reload();
      return response;
    };
    window.fetch = watched;
    return () => { if (window.fetch === watched) window.fetch = original; };
  }, [accepted]);

  if (accepted || OPEN_PATHS.has(pathname)) return children;

  const accept = async () => {
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/account/terms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accepted: true, version: TERMS_VERSION }) });
      if (response.ok) { window.location.reload(); return; }
      setError(((await response.json().catch(() => null)) as { error?: string } | null)?.error || 'Your acceptance could not be saved.');
    } catch { setError('Your acceptance could not be saved. Check your connection.'); }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="terms-title" className="my-auto w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 text-[var(--color-text-primary)] shadow-xl sm:p-8">
        <h2 id="terms-title" className="font-[family-name:var(--font-heading)] text-xl font-semibold">Before you continue</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--color-text-secondary)]">
          <li>This is a free, open-source <strong>demo for experimentation only</strong>. It is provided as is, and its output is not professional advice.</li>
          <li>You choose what to enter and are responsible for it. Don’t enter confidential, sensitive or other people’s personal data.</li>
          <li>{LEGAL_ENTITY} records your email and acceptance. It does not sell your data or use it for advertising or model training.</li>
          <li>Third-party providers (such as Neon, Mem0 and AI model providers) process and may store your data under their own terms. {LEGAL_ENTITY} is not responsible for their handling of it.</li>
          <li>You can download or delete your data at any time from the <Link href="/account" className="underline">Privacy page</Link>.</li>
        </ul>
        <label className="mt-5 flex items-start gap-3 text-sm leading-6">
          <input type="checkbox" autoFocus checked={checked} onChange={(event) => setChecked(event.target.checked)} className="mt-1 h-4 w-4" />
          <span>I am at least 18 years old, and I agree to the <Link href="/terms" target="_blank" className="underline">Terms and Conditions</Link> and <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link>.</span>
        </label>
        {error && <p role="alert" className="mt-3 text-sm font-medium text-[var(--color-destructive)]">{error}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="button" disabled={!checked || saving} onClick={accept} className="rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving…' : 'Accept and continue'}</button>
          <a href="/auth/logout" className="text-sm underline">Decline and log out</a>
        </div>
      </div>
    </div>
  );
}
