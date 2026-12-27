// SPDX-License-Identifier: Apache-2.0
// Choose a solution for each agent memory type.
'use client';

import { useState } from 'react';

import { useAdvisorStore } from '@/store/advisor-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { MEMORY_TYPES } from '@/data';
import { MemoryTypeId } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function MemoryArchitectureBuilder() {
  const { memoryChoices, memoryManagement, setMemoryChoice, setMemoryManagement } = useAdvisorStore();
  useScreenFields(MEMORY_TYPES.flatMap((type) => [
    { id: `memory-${type.id}`, label: `${type.label} solution`, value: type.opts[memoryChoices[type.id]]?.name ?? '', options: type.opts.map((option) => option.name), set: (name: string) => setMemoryChoice(type.id, type.opts.findIndex((option) => option.name === name)) },
    { id: `memory-${type.id}-management`, label: `${type.label}: ${type.secondaryLabel}`, value: type.secondaryOptions.find((option) => option.id === memoryManagement[type.id])?.label ?? '', options: type.secondaryOptions.map((option) => option.label), set: (label: string) => setMemoryManagement(type.id, type.secondaryOptions.find((option) => option.label === label)!.id) },
  ]));
  const [expanded, setExpanded] = useState<MemoryTypeId | null>('short-term');

  return (
    <div className="mt-7">
      <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
        Build your memory architecture
      </div>
      <p className="text-[12.5px] leading-[1.5] text-[var(--color-text-secondary)] mt-1.5 max-w-[680px]">
        Per the CoALA taxonomy (Sumers et al., Princeton 2023), agent memory splits into one in-context
        working memory and three long-term types that differ in <em>what kind of information</em> they
        store, not just how long — semantic (facts), episodic (past experiences) and procedural (rules and
        skills). Pick a solution and a management approach for each, then see how they combine below.
        AWS frames the same four stores along a duration × scope axis instead — in-context, session,
        durable and shared cross-agent memory — worth a look once agents start sharing state with each other.
      </p>

      {/* Summary strip */}
      <div className="flex flex-wrap gap-2 mt-4">
        {MEMORY_TYPES.map((mt) => {
          const opt = mt.opts[memoryChoices[mt.id] ?? 0];
          const isOpen = expanded === mt.id;
          return (
            <button
              key={mt.id}
              onClick={() => setExpanded(isOpen ? null : mt.id)}
              className={cn(
                'flex items-center gap-2 rounded-full border px-3 py-1.5 text-left cursor-pointer transition-colors',
                isOpen
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border)]'
              )}
            >
              <span className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase tracking-[0.04em] text-[var(--color-text-label)]">
                {mt.shortLabel}
              </span>
              <span className="text-[11px] font-semibold text-[var(--color-text-primary)]">
                {opt?.vendor}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detail sections */}
      <div className="flex flex-col gap-3 mt-4">
        {MEMORY_TYPES.map((mt) => {
          const isOpen = expanded === mt.id;
          const currentChoice = memoryChoices[mt.id] ?? 0;
          const currentManagement = memoryManagement[mt.id] ?? mt.secondaryOptions[0]?.id;

          return (
            <Card key={mt.id} className={cn(isOpen && 'border-[var(--color-primary)]')}>
              <CardHeader className="cursor-pointer px-4" onClick={() => setExpanded(isOpen ? null : mt.id)}>
                <div>
                  <CardTitle>{mt.label}</CardTitle>
                  <CardDescription className="mt-1">{mt.tagline}</CardDescription>
                </div>
                <span className={cn('flex-none text-[var(--color-text-muted)] transition-transform', isOpen && 'rotate-180')}>
                  ⌄
                </span>
              </CardHeader>

              {isOpen && (
                <CardContent className="flex flex-col gap-3.5 mt-1">
                  <p className="text-[12px] leading-[1.5] text-[#494949]">{mt.description}</p>
                  <p className="text-[11px] leading-[1.4] text-[var(--color-text-dim)] italic">e.g. {mt.example}</p>

                  {/* Secondary dimension (management style / context technique) */}
                  <div>
                    <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.08em] uppercase text-[var(--color-text-label)] mb-1.5">
                      {mt.secondaryLabel}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {mt.secondaryOptions.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setMemoryManagement(mt.id, s.id)}
                          className={cn(
                            'text-left rounded-[9px] border px-3 py-2 cursor-pointer transition-colors',
                            currentManagement === s.id
                              ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)]'
                              : 'border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-border)]'
                          )}
                        >
                          <span className="block text-[11px] font-semibold text-[var(--color-text-primary)]">
                            {s.label}
                          </span>
                          <span className="block text-[10.5px] mt-0.5 leading-[1.4] text-[var(--color-text-dim)]">
                            {s.detail}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Solution options */}
                  <div>
                    <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.08em] uppercase text-[var(--color-text-label)] mb-1.5">
                      Solution
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {mt.opts.map((opt, i) => {
                        const chosen = i === currentChoice;
                        const isThirdParty = opt.category === 'third-party';
                        return (
                          <button
                            key={i}
                            onClick={() => setMemoryChoice(mt.id, i)}
                            className={cn(
                              'w-full text-left flex items-center gap-3 border rounded-[10px] px-3 py-2 cursor-pointer transition-colors',
                              chosen
                                ? 'border-[var(--color-primary)] bg-[var(--color-card)] shadow-[0_2px_8px_rgba(var(--color-signal-rgb),0.08)]'
                                : isThirdParty
                                  ? 'border-[#C7D2FE] bg-[#FAFAFF] hover:border-[#A5B4FC]'
                                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border)]'
                            )}
                          >
                            <span
                              className={cn(
                                'flex-none w-16 font-[family-name:var(--font-mono)] text-[9.5px] font-bold text-center rounded-full py-0.5 px-1',
                                isThirdParty
                                  ? 'bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]'
                                  : chosen
                                    ? 'text-[var(--color-text-primary)]'
                                    : 'text-[#7A7A80]'
                              )}
                            >
                              {opt.vendor}
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="block font-[family-name:var(--font-heading)] font-semibold text-[12px] text-[var(--color-text-primary)] leading-tight">
                                {opt.name}
                              </span>
                              <span className="block text-[10.5px] text-[var(--color-text-dim)] mt-0.5">
                                {opt.note}
                              </span>
                            </span>
                            <span
                              className={cn(
                                'flex-none w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] text-white',
                                chosen ? 'bg-[var(--color-primary)]' : 'border-[1.5px] border-[#D4D4D8] bg-transparent'
                              )}
                            >
                              {chosen ? '✓' : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
