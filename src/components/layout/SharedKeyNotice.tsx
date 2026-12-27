// SPDX-License-Identifier: Apache-2.0
// Notice shown when requests would use a shared server key.
'use client';

import { SHARED_KEY_PROVIDERS, type SharedKeyProvider } from '@/services/provider-config';
import { sharedKeyInUse, useModelSettingsStore } from '@/store/model-settings-store';

export function SharedKeyMessage({ provider }: { provider: SharedKeyProvider }) {
  const { label, keysUrl } = SHARED_KEY_PROVIDERS[provider];
  return <>
    <strong>Experimental free access.</strong> AI requests use a shared {label} key, offered free courtesy of the model providers, with limited usage. Requests may be slowed or refused, and access can end at any time. For reliable use and a choice of models, add your own{' '}
    <a href={keysUrl} target="_blank" rel="noopener noreferrer" className="underline">{label} API key</a>.
  </>;
}

/** Shown wherever AI requests would spend the shared key. Renders nothing otherwise. */
export function SharedKeyNotice({ className = '' }: { className?: string }) {
  const provider = useModelSettingsStore(sharedKeyInUse);
  const openSettings = useModelSettingsStore((state) => state.openSettings);
  if (!provider) return null;
  return <p role="note" className={`rounded-lg border border-[var(--color-border)] bg-[var(--color-primary-bg)] px-3 py-2 text-xs leading-5 text-[var(--color-text-primary)] ${className}`}>
    <SharedKeyMessage provider={provider} />{' '}
    <button type="button" aria-haspopup="dialog" onClick={openSettings} className="font-semibold underline">Add your key</button>
  </p>;
}
