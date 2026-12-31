// SPDX-License-Identifier: Apache-2.0
// Approved Prompt Registry. The records are samples, but an approved prompt can be pinned to a real app prompt.
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { REGISTRY_PROMPTS, type RegistryPrompt } from '@/data/prompt-registry';
import { cn } from '@/lib/utils';
import { PROMPT_SLOTS, placeholdersOf } from '@/services/prompts';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { ReferenceNote } from '@/components/layout/ReferenceNote';
import { RegistryTabs } from './RegistryIllustration';

const categories = ['All', 'Advisory', 'Governance', 'Architecture'] as const;
const mono = 'font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.1em]';
const card = 'min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-sm';
const button = 'rounded-lg border px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60';
const secondary = `${button} border-[var(--color-border)] bg-[var(--color-card)] enabled:hover:border-[var(--color-primary)]`;
const primary = `${button} border-transparent bg-[var(--color-primary)] text-[var(--color-primary-foreground)]`;

function Status({ prompt }: { prompt: RegistryPrompt }) {
  const approved = prompt.status === 'Approved';
  return <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5', mono, approved ? 'bg-[var(--color-success-bg)]' : 'bg-[var(--color-warning-bg)]')}>
    <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', approved ? 'bg-[var(--color-success)]' : 'bg-[var(--color-warning)]')} />{prompt.status} · {prompt.version}
  </span>;
}

export function PromptRegistry() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<typeof categories[number]>('All');
  const [selectedCode, setSelectedCode] = useState(REGISTRY_PROMPTS[0].code);
  const [copied, setCopied] = useState('');
  const prompts = useModelSettingsStore((state) => state.prompts);
  const canPin = useModelSettingsStore((state) => state.promptStorage === 'ready');
  const pinPrompt = useModelSettingsStore((state) => state.pinPrompt);
  const items = REGISTRY_PROMPTS.filter((item) => (category === 'All' || item.category === category)
    && `${item.name} ${item.summary} ${item.code} ${item.owner}`.toLowerCase().includes(query.trim().toLowerCase()));
  const selected = items.find((item) => item.code === selectedCode) ?? items[0];
  const slot = selected?.slot;
  const inUse = slot ? prompts[slot] === selected.template : false;
  const variables: [string, string?][] = slot
    ? placeholdersOf(slot).filter(([, item]) => item.required).map(([name, item]) => [`{{${name}}}`, item.description])
    : (selected?.variables ?? []).map((name) => [name]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(selected.template);
      setCopied(selected.code);
    } catch { setCopied('failed'); }
    setTimeout(() => setCopied(''), 1800);
  };

  return <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
    <header className="border-b border-[var(--color-border)] bg-[var(--color-card)] px-5 py-4 sm:px-10">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/agent-platform" className="text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">← Platform blueprint</Link>
          <p className={cn('mt-1 text-[var(--color-primary)]', mono)}>Catalog · Enterprise registry 04</p>
        </div>
        <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">Illustrative concept · sample data</span>
      </div>
    </header>

    <section className="border-b border-[var(--color-border)] bg-[var(--color-card)] px-5 pt-8 sm:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <h1 className="font-[family-name:var(--font-heading)] text-[34px] font-semibold leading-tight tracking-[-0.04em] sm:text-[42px]">Approved Prompt Registry</h1>
            <p className="mt-2 max-w-[760px] text-[13px] leading-6 text-[var(--color-text-secondary)]">Enterprise-vetted prompts with their evaluation scores, required variables, and policy guardrails. Approved prompts can be pinned to this app’s own prompts in Settings.</p>
          </div>
          <div>
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled aria-describedby="registry-actions-note" className={secondary}>Sync registry</button>
              <button type="button" disabled aria-describedby="registry-actions-note" className={primary}>Submit prompt for approval</button>
            </div>
            <p id="registry-actions-note" className="mt-2 text-[11px] text-[var(--color-text-secondary)]">Illustrative: need a connected registry.</p>
          </div>
        </div>
        <RegistryTabs kind="prompts" />
      </div>
    </section>

    <div className="px-5 py-7 sm:px-10">
      <div className="mx-auto grid max-w-[1440px] items-start gap-5 lg:grid-cols-12">
        <section aria-label="Prompt catalog" className={cn(card, 'p-4 lg:col-span-5')}>
          <label className="sr-only" htmlFor="prompt-search">Search prompts</label>
          <input id="prompt-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, ID, or owner…" className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-xs focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
          <div role="group" aria-label="Filter by category" className="mt-3 flex flex-wrap gap-2">
            {categories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={cn('rounded-full border px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]', mono, category === item ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)]' : 'border-[var(--color-border-light)] bg-[var(--color-background)] text-[var(--color-text-secondary)]')}>{item}</button>)}
          </div>
          <ul className="mt-4 space-y-2">
            {items.map((item) => <li key={item.code}><button type="button" aria-pressed={item === selected} onClick={() => setSelectedCode(item.code)} className={cn('w-full rounded-xl border p-3 text-left transition hover:border-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]', item === selected ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)]' : 'border-[var(--color-border-light)] bg-[var(--color-background)]')}>
              <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5"><span className="min-w-0 text-sm font-medium">{item.name}</span><Status prompt={item} /></span>
              <span className="mt-1.5 block text-xs leading-5 text-[var(--color-text-secondary)]">{item.summary}</span>
            </button></li>)}
          </ul>
          {!items.length && <p role="status" className="py-10 text-center text-xs text-[var(--color-text-secondary)]">No prompts match these filters.</p>}
        </section>

        {selected && <section aria-label="Prompt details" className={cn(card, 'p-5 sm:p-6 lg:col-span-7')}>
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border-light)] pb-5">
            <div className="min-w-0 max-w-xl">
              <div className="flex flex-wrap items-center gap-2"><span className={cn('text-[var(--color-primary)]', mono)}>{selected.code}</span><Status prompt={selected} /></div>
              <h2 className="mt-2 font-[family-name:var(--font-heading)] text-[23px] font-semibold leading-tight tracking-tight">{selected.name}</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">{selected.summary}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void copy()} className={secondary}><span aria-live="polite">{copied === selected.code ? 'Copied' : copied === 'failed' ? 'Copy failed' : 'Copy template'}</span></button>
              {slot && <button type="button" disabled={selected.status !== 'Approved' || inUse || !canPin} onClick={() => pinPrompt(slot, selected.template)} className={primary}>{selected.status !== 'Approved' ? 'Awaiting approval' : inUse ? 'Pinned' : 'Pin in Settings'}</button>}
            </div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['Owner', selected.owner], ['Risk tier', selected.risk], ['Eval score', selected.evalScore], ['Last approved', selected.approvedOn]].map(([term, value]) => <div key={term} className="rounded-xl border border-[var(--color-border-light)] bg-[var(--color-background)] p-3"><dt className={cn('text-[var(--color-text-secondary)]', mono)}>{term}</dt><dd className="mt-1 text-xs font-medium">{value}</dd></div>)}
          </dl>
          <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-[family-name:var(--font-heading)] text-[17px] font-semibold">Prompt template</h3>
            <span className="text-xs text-[var(--color-text-secondary)]">{slot ? `For: ${PROMPT_SLOTS[slot].name}${inUse ? ' · in use' : ''}` : 'Reference only: not used by this app'}</span>
          </div>
          <pre tabIndex={0} aria-label="Prompt template" className="mt-2 max-h-[420px] overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 font-[family-name:var(--font-mono)] text-xs leading-6">{selected.template}</pre>
          <div className="mt-6 grid gap-5 border-t border-[var(--color-border-light)] pt-5 sm:grid-cols-2">
            <div className="min-w-0"><h3 className="font-[family-name:var(--font-heading)] text-[17px] font-semibold">Required variables</h3><ul className="mt-2 flex flex-wrap gap-2">{variables.map(([name, description]) => <li key={name} title={description} className="break-all rounded-md border border-[var(--color-border-light)] bg-[var(--color-background)] px-2 py-1 font-[family-name:var(--font-mono)] text-[11px]">{name}</li>)}</ul></div>
            <div><h3 className="font-[family-name:var(--font-heading)] text-[17px] font-semibold">Approval and guardrails</h3><p className="mt-2 text-xs leading-5 text-[var(--color-text-secondary)]">{selected.guardrails}</p></div>
          </div>
          {selected.source && <ReferenceNote section="prompts" className="mt-5">Adapted from a published paper.</ReferenceNote>}
        </section>}
      </div>
    </div>
  </main>;
}
