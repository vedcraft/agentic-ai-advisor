// SPDX-License-Identifier: Apache-2.0
// Toggles for the sources the assistant may search.
'use client';

import { useModelSettingsStore } from '@/store/model-settings-store';

/** Which sources the assistant may search. Kept as the user's default. */
export function SearchToggles() {
  const { searchWiki, searchWeb, setSearchToggle } = useModelSettingsStore();
  return <div className="mt-2 space-y-2 text-[11px]">
    <div className="flex items-center gap-2"><input type="checkbox" aria-label="Search Agentic Knowledge Base" checked={searchWiki} onChange={(event) => setSearchToggle('searchWiki', event.target.checked)} /><a href="https://agentic-ai.readthedocs.io" title="https://agentic-ai.readthedocs.io" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] underline">Search Agentic Knowledge Base</a></div>
    <label className="flex items-center gap-2"><input type="checkbox" checked={searchWeb} onChange={(event) => setSearchToggle('searchWeb', event.target.checked)} />Search the web</label>
    {searchWeb && <p className="text-[var(--color-text-muted)]">Your question may be sent to your search provider.</p>}
  </div>;
}
