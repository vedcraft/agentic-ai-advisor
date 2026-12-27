// SPDX-License-Identifier: Apache-2.0
// Settings section for choosing where API keys are kept.
'use client';

import { useState } from 'react';
import { CONNECTIONS, rowConnection, type ConnectionId } from '@/services/connections';
import type { ModelSettings } from '@/store/model-settings-store';

type Props = {
  draft: ModelSettings;
  /** How many keys the account holds now, before this form is saved. */
  storedCount: number;
  /** Turning saving on needs a confirmation; keeping it on does not. */
  needsConsent: boolean;
  consent: boolean;
  onStorage: (storage: ModelSettings['keyStorage']) => void;
  onConsent: (consent: boolean) => void;
};

/** "model:openai" reads as "AI model · openai". */
function label(row: string) {
  const [id, provider] = row.split(':');
  return (CONNECTIONS[id as ConnectionId]?.label ?? id) + (provider ? ` · ${provider}` : '');
}
const small = 'text-xs leading-5 text-[var(--color-text-secondary)]';

/** Where the user's keys are kept: this page by default, or encrypted in their account if they choose. */
export function KeyStorageSection({ draft, storedCount, needsConsent, consent, onStorage, onConsent }: Props) {
  const saved = Object.keys(draft.savedRows).sort();
  const toAccount = draft.keyStorage === 'account';
  const option = (value: ModelSettings['keyStorage'], label: string, detail: string) => <label className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-[var(--color-card)] p-4 ${draft.keyStorage === value ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>
    <input type="radio" name="key-storage" value={value} checked={draft.keyStorage === value} onChange={() => onStorage(value)} className="mt-1 accent-[var(--color-primary)]" />
    <span><span className="block text-sm font-medium">{label}</span><span className={`mt-1 block ${small}`}>{detail}</span></span>
  </label>;

  // Saving still waiting for consent cannot be hidden.
  const mustOpen = toAccount && needsConsent && !consent;
  const [open, setOpen] = useState(false);
  const warning = 'mt-3 rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs leading-5';

  return <section aria-labelledby="heading-key-storage" className="rounded-2xl border-2 border-[var(--color-primary)] bg-[var(--color-primary-bg)] px-6 py-3">
    <button type="button" aria-expanded={open || mustOpen} aria-controls="key-storage-details" onClick={() => setOpen(!open)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 py-1 text-left focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]">
      <h2 id="heading-key-storage" className="font-[family-name:var(--font-heading)] text-[15px] font-semibold">Where your API keys are kept</h2>
      <span className="rounded-full border border-[var(--color-primary)] bg-[var(--color-card)] px-3 py-0.5 text-xs font-medium">{toAccount ? 'Server: encrypted in your account' : 'Client: this browser session only'}</span>
      <span aria-hidden="true" className="ml-auto text-xs font-medium text-[var(--color-primary)]">{open || mustOpen ? 'Hide ▴' : 'Details ▾'}</span>
    </button>
    {/* What needs the user's attention shows even while collapsed. */}
    {draft.savingAvailable && !draft.savedKeysKnown && <p role="status" className={warning}>We could not check for saved keys. Reload the page to try again.</p>}
    {draft.unreadableKeys.length > 0 && <p role="status" className={warning}>These saved keys can no longer be read: {draft.unreadableKeys.map(label).join(', ')}. Enter them again below. The old copies are deleted when you save.</p>}
    {draft.savingAvailable && !toAccount && storedCount > 0 && <p role="status" className={warning}>Saving settings will delete the keys stored in your account. To keep using them in this session, enter them again below.</p>}
    <div id="key-storage-details" hidden={!open && !mustOpen}>
    {!draft.savingAvailable && <p className={`mt-1 max-w-3xl ${small}`}>Keys you enter stay in this browser session only. They are not written to browser storage or our database, are sent to this app’s server only to call the service they belong to, and are cleared when you reload, close the tab or open a saved workspace.</p>}
    {draft.savingAvailable && <>
      <fieldset className="mt-3 grid gap-3 md:grid-cols-2">
        <legend className="sr-only">Key storage</legend>
        {option('session', 'This browser session only (default)', 'Not written to browser storage or our database. Cleared when you reload, close the tab or open a saved workspace.')}
        {option('account', 'Save encrypted to my account', 'Stored on our server, so you do not have to enter your keys again, on any device you sign in from.')}
      </fieldset>
      {toAccount && <div className="mt-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4">
        <h3 className="text-sm font-medium">Before you save keys on our server</h3>
        <ul className={`mt-2 list-disc space-y-1 pl-5 ${small}`}>
          <li>Keys are encrypted with AES-256-GCM, using a key unique to your account, before they reach the database. They are never sent back to your browser.</li>
          <li>This is not end-to-end encryption. Our server decrypts a key to call its service, so someone who gained control of the server could read it. No system is completely secure, and this is a demo.</li>
          <li>Anyone who can sign in to your account can use your saved keys, though not view them.</li>
          <li>Use a separate key with limited permissions and a spending cap. If you suspect misuse, revoke it with the provider: deleting it here does not.</li>
          <li>Your Neon connection URL is never saved. It always stays in the browser session.</li>
        </ul>
        {needsConsent && <label className="mt-3 flex items-start gap-2 text-xs font-medium leading-5"><input type="checkbox" checked={consent} onChange={(event) => onConsent(event.target.checked)} className="mt-1 accent-[var(--color-primary)]" />I understand the risks and want my keys saved to my account.</label>}
        {saved.length > 0 && <div className="mt-4 border-t border-[var(--color-border-light)] pt-3">
          <h3 className="text-sm font-medium">Saved to your account, one per provider</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {saved.map((row) => <li key={row} className="flex items-center gap-2 rounded-full border border-[var(--color-border)] py-1 pl-3 pr-1 text-xs">{label(row)}<button type="button" aria-label={`Clear saved key: ${label(row)}`} onClick={() => draft.forgetSavedKey(rowConnection(row) as ConnectionId, row)} className="rounded-full px-2 py-0.5 underline focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]">Clear</button></li>)}
          </ul>
        </div>}
        {saved.length < storedCount && <p role="status" className={`mt-3 ${small}`}>Cleared keys, and keys for connections you pointed elsewhere, are deleted from your account when you save settings.</p>}
      </div>}
    </>}
    <p className={`mt-3 ${small}`}>Without a key of your own, the server’s keys are used when available.</p>
    </div>
  </section>;
}
