// SPDX-License-Identifier: Apache-2.0
// Settings section for editing the app's prompts. Edits stay in the Settings draft until it is saved.
'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { REGISTRY_PROMPTS } from '@/data/prompt-registry';
import { cn } from '@/lib/utils';
import { MAX_PROMPT_LENGTH, PROMPT_IDS, PROMPT_SLOTS, placeholdersOf, promptProblems, type PromptId, type PromptOverrides } from '@/services/prompts';

const small = 'text-xs leading-5 text-[var(--color-text-secondary)]';
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]';

/** The approved registry prompt a template came from, if it is unchanged. */
const pinned = (id: PromptId, template: string) => REGISTRY_PROMPTS.find((item) => item.slot === id && item.template === template);

type Props = {
  prompts: PromptOverrides;
  /** The prompt to show opened, such as one just pinned from the registry. */
  initial?: PromptId;
  demo?: boolean;
  storage: 'ready' | 'off' | 'unread';
  onChange: (id: PromptId, template: string) => void;
  onLeave: (event: { preventDefault: () => void }) => void;
};

export function PromptSettingsSection({ prompts, initial, demo, storage, onChange, onLeave }: Props) {
  return <section id="settings-prompts" aria-labelledby="heading-prompts" className="scroll-mt-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-sm">
    <h2 id="heading-prompts" className="font-[family-name:var(--font-heading)] text-[17px] font-semibold">Application Prompts</h2>
    <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">Change how the app instructs its AI model, or start from an approved prompt in the <Link href="/agent-platform/registry/prompts" onClick={onLeave} className="font-medium text-[var(--color-primary)] underline">Prompt Registry</Link>. Your edits are saved to your account and apply only to you. The app defaults never change, so you can always go back.</p>
    {demo && <p role="note" className="mt-3 rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs leading-5">Demo mode simulates the AI, so prompts cannot be changed here.</p>}
    {!demo && storage !== 'ready' && <p role="status" className="mt-3 rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs leading-5">{storage === 'off' ? 'Prompts cannot be changed on this deployment, because it has no database to save them in.' : 'We could not load your saved prompts, so they cannot be changed now. Reload the page to try again.'}</p>}
    <div className="mt-4 space-y-3">
      {PROMPT_IDS.map((id) => <PromptEditor key={id} id={id} template={prompts[id] ?? PROMPT_SLOTS[id].template} open={id === initial} readOnly={demo || storage !== 'ready'} onChange={(template) => onChange(id, template)} />)}
    </div>
  </section>;
}

function PromptEditor({ id, template, open, readOnly = false, onChange }: { id: PromptId; template: string; open: boolean; readOnly?: boolean; onChange: (template: string) => void }) {
  const editor = useRef<HTMLTextAreaElement>(null);
  const slot = PROMPT_SLOTS[id];
  const problems = promptProblems(id, template);
  const source = pinned(id, template);
  const isDefault = template === slot.template;
  const approved = REGISTRY_PROMPTS.filter((item) => item.slot === id && item.status === 'Approved');
  const status = problems.length ? 'Needs fixing' : isDefault ? 'Default' : source ? source.code : 'Customized';

  const insert = (name: string) => {
    const field = editor.current;
    if (!field || readOnly) return;
    field.focus();
    field.setRangeText(`{{${name}}}`, field.selectionStart, field.selectionEnd, 'end');
    // React only sees the change through an input event, and would otherwise miss a later deletion of this text.
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };

  return <details open={open} className="group rounded-xl border border-[var(--color-border-light)] bg-[var(--color-background)]">
    <summary className={cn('flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-3 [&::-webkit-details-marker]:hidden', focus)}>
      <span className="min-w-0 flex-1 basis-48"><span className="block text-sm font-medium">{slot.name}</span><span className={cn('block', small)}>{slot.summary}</span></span>
      <span className={cn('rounded-full border px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.1em]', problems.length ? 'border-transparent bg-[var(--color-warning-bg)]' : isDefault ? 'border-[var(--color-border-light)] text-[var(--color-text-secondary)]' : 'border-transparent bg-[var(--color-primary-bg)]')}>{status}</span>
      <span aria-hidden="true" className="text-xs text-[var(--color-primary)] transition group-open:rotate-180">▾</span>
    </summary>
    <div className="border-t border-[var(--color-border-light)] p-4">
      {approved.length > 0 && <label className="mb-3 block text-xs font-medium">Start from
        <select disabled={readOnly} value={isDefault ? 'default' : source?.code ?? 'custom'} onChange={(event) => onChange(approved.find((item) => item.code === event.target.value)?.template ?? slot.template)} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2 text-xs font-normal">
          <option value="default">App default</option>
          {approved.map((item) => <option key={item.code} value={item.code}>{item.name} · {item.code} {item.version}</option>)}
          {!isDefault && !source && <option value="custom" disabled>Your own edit</option>}
        </select>
      </label>}
      <label htmlFor={`prompt-${id}`} className="block text-xs font-medium">Prompt template</label>
      <textarea ref={editor} id={`prompt-${id}`} value={template} readOnly={readOnly} rows={12} spellCheck={false} aria-invalid={problems.length > 0} aria-describedby={`prompt-${id}-status`} onChange={(event) => onChange(event.target.value)} className="mt-1 block w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2 font-[family-name:var(--font-mono)] text-xs leading-5 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div id={`prompt-${id}-status`} role="status" className="min-w-0 flex-1 basis-60 text-xs leading-5">
          {problems.length ? <ul className="list-disc space-y-1 rounded-lg bg-[var(--color-warning-bg)] py-2 pl-7 pr-3">{problems.map((problem) => <li key={problem} className="break-words">{problem}</li>)}</ul> : <span className="text-[var(--color-text-secondary)]">All required placeholders are in place · {template.length} of {MAX_PROMPT_LENGTH} characters</span>}
        </div>
        <button type="button" disabled={isDefault || readOnly} onClick={() => onChange(slot.template)} className={cn('rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-medium disabled:opacity-50', focus)}>Reset to default</button>
      </div>
      <h3 className="mt-4 text-xs font-medium">Placeholders <span className="font-normal text-[var(--color-text-secondary)]">The app fills these in. Select one to insert it. Those marked * are required, once each.</span></h3>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {placeholdersOf(id).map(([name, { description, required }]) => <li key={name} className="min-w-0">
          <button type="button" disabled={readOnly} onClick={() => insert(name)} aria-label={`Insert ${name}`} className={cn('max-w-full break-all rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1 text-left font-[family-name:var(--font-mono)] text-[11px] hover:border-[var(--color-primary)]', focus)}>{`{{${name}}}`}{required && ' *'}</button>
          <span className={cn('mt-0.5 block', small)}>{description}</span>
        </li>)}
      </ul>
    </div>
  </details>;
}
