// SPDX-License-Identifier: Apache-2.0
// Choose a sandbox for agent-run code, filtered by what the workload needs.
'use client';

import { useState } from 'react';

import { useAdvisorStore } from '@/store/advisor-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { SANDBOX_NEEDS, SANDBOX_OPTIONS } from '@/data';
import { cn } from '@/lib/utils';

const UNDECIDED = 'Not selected';

export function SandboxSelector() {
  const { sandboxChoice, setSandboxChoice } = useAdvisorStore();
  const [needs, setNeeds] = useState<string[]>([]);
  const selected = SANDBOX_OPTIONS.find((option) => option.id === sandboxChoice);
  const matches = SANDBOX_OPTIONS.filter((option) => needs.every((need) => option.needs.includes(need)));
  useScreenFields([{ id: 'sandbox', label: 'Agent sandbox', value: selected?.name ?? UNDECIDED, options: [UNDECIDED, ...SANDBOX_OPTIONS.map((option) => option.name)], set: (name: string) => setSandboxChoice(SANDBOX_OPTIONS.find((option) => option.name === name)?.id ?? '') }]);

  const chip = 'rounded-full border px-3 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors';
  const chipOn = 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] text-[var(--color-text-primary)]';
  const chipOff = 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]';

  return (
    <div className="mt-7">
      <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
        Choose your agent sandbox
      </div>
      <p className="text-[12.5px] leading-[1.5] text-[var(--color-text-secondary)] mt-1.5 max-w-[680px]">
        Where code written by an agent runs. Filter by what you need, compare isolation and trade-offs,
        then pick one. ADR 40 records how strict isolation and outbound access must be.
        Details were checked in December 2026; confirm them with the vendor before you commit.
      </p>
      <p className="text-[12px] mt-2 text-[var(--color-text-primary)]" aria-live="polite">
        <span className="font-semibold">Selected: {selected?.name ?? UNDECIDED}</span>
        {selected && (
          <button type="button" onClick={() => setSandboxChoice('')} className="ml-2 underline cursor-pointer text-[var(--color-text-secondary)] bg-transparent border-0 p-0">
            Clear
          </button>
        )}
      </p>

      <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Filter sandboxes by need">
        {SANDBOX_NEEDS.map((need) => {
          const on = needs.includes(need.id);
          return (
            <button key={need.id} type="button" aria-pressed={on} className={cn(chip, on ? chipOn : chipOff)}
              onClick={() => setNeeds(on ? needs.filter((id) => id !== need.id) : [...needs, need.id])}>
              {need.label}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] mt-2 text-[var(--color-text-muted)]">
        {matches.length === 0 ? 'No sandbox in this list meets every filter. Remove one to see options.' : `${matches.length} of ${SANDBOX_OPTIONS.length} sandboxes`}
      </p>

      <div className="flex flex-col gap-2 mt-2">
        {matches.map((option) => {
          const chosen = option.id === sandboxChoice;
          return (
            <div key={option.id} className={cn('border rounded-[11px] bg-[var(--color-surface)]', chosen ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]')}>
              <button type="button" aria-pressed={chosen} onClick={() => setSandboxChoice(option.id)} className="w-full text-left p-3 cursor-pointer bg-transparent border-0">
                <span className="flex items-center gap-2">
                  <span className="flex-1 font-[family-name:var(--font-heading)] font-semibold text-[13px] text-[var(--color-text-primary)]">
                    {option.name}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase text-[var(--color-text-label)]">
                    {option.group}
                  </span>
                  <span aria-hidden className={cn('flex-none w-[18px] h-[18px] rounded-full border-[1.5px] text-[11px] flex items-center justify-center', chosen ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white' : 'border-[#D4D4D8]')}>
                    {chosen ? '✓' : ''}
                  </span>
                </span>
                <span className="block text-[11px] leading-[1.45] mt-1 text-[var(--color-text-secondary)]">{option.strength}</span>
                <span className="block text-[10.5px] leading-[1.45] mt-1 text-[var(--color-text-dim)]">
                  Isolation: {option.isolation}. Runs: {option.runs}.
                </span>
                <span className="block text-[10.5px] leading-[1.45] mt-0.5 text-[var(--color-warning)]">Watch: {option.watch}</span>
              </button>
              <a href={option.url} target="_blank" rel="noreferrer" className="inline-block px-3 pb-2.5 text-[10.5px] underline text-[var(--color-text-secondary)]">
                Source<span className="sr-only"> for {option.name}</span>
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
