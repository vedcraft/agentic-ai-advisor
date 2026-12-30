// SPDX-License-Identifier: Apache-2.0
// Design Decisions tab: table of all ADRs and the selected record.
'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ADRS } from '@/data';
import { isPageEscape } from '@/lib/escape';
import { buildADRDecisionRows, type ADRDecisionRow } from '@/services/adrs';
import { useAdvisorStore } from '@/store/advisor-store';
import { ADRDetail } from './ADRDetail';

const IMPACT_STYLE: Record<
  ADRDecisionRow['impact'],
  { text: string; bg: string; border: string }
> = {
  High: {
    text: 'text-[var(--color-primary)]',
    bg: 'bg-[var(--color-primary-bg)]',
    border: 'border-[rgba(var(--color-signal-rgb),0.3)]',
  },
  Medium: {
    text: 'text-[var(--color-warning)]',
    bg: 'bg-[var(--color-warning-bg)]',
    border: 'border-[rgba(199,121,0,0.3)]',
  },
  Low: {
    text: 'text-[var(--color-success)]',
    bg: 'bg-[var(--color-success-bg)]',
    border: 'border-[rgba(31,138,91,0.3)]',
  },
};

function Pill({ children, className = '' }: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-[3px] font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase tracking-[0.04em] ${className}`}>
      {children}
    </span>
  );
}

function DecisionTable({ rows, onOpen }: {
  rows: ADRDecisionRow[];
  onOpen: (index: number) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card)]">
      <table className="w-full min-w-[820px] border-collapse">
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)] text-left">
            {['ADR', 'Decision', 'Domain', 'Impact', 'Selected option', 'Status', ''].map((heading) => (
              <th key={heading} className="px-3 py-3 font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-label)]">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const impact = IMPACT_STYLE[row.impact];
            return (
              <tr key={row.num} className="border-b border-[var(--color-border-light)] last:border-b-0 hover:bg-[var(--color-surface-alt)]">
                <td className="px-3 py-3 align-top font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">ADR-{row.num}</td>
                <td className="max-w-[250px] px-3 py-3 align-top font-[family-name:var(--font-heading)] text-[12px] font-semibold leading-[1.35] text-[var(--color-text-primary)]">{row.title}</td>
                <td className="px-3 py-3 align-top text-[10.5px] leading-[1.35] text-[var(--color-text-dim)]">{row.domain}</td>
                <td className="px-3 py-3 align-top">
                  <Pill className={`${impact.text} ${impact.bg} ${impact.border}`}>{row.impact}</Pill>
                </td>
                <td className="max-w-[220px] px-3 py-3 align-top text-[11px] leading-[1.4] text-[var(--color-text-secondary)]">
                  {row.choiceName}
                  {row.effort ? (
                    <span className="mt-1 block font-[family-name:var(--font-mono)] text-[8px] uppercase tracking-[0.05em] text-[var(--color-text-muted)]">{row.effort} effort</span>
                  ) : null}
                </td>
                <td className="px-3 py-3 align-top">
                  <Pill className={row.status === 'Decided'
                    ? 'border-[rgba(31,138,91,0.3)] bg-[var(--color-success-bg)] text-[var(--color-success)]'
                    : 'border-[rgba(var(--color-signal-rgb),0.25)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]'}>
                    {row.status}
                  </Pill>
                </td>
                <td className="px-3 py-3 text-right align-top">
                  <button
                    type="button"
                    onClick={() => onOpen(index)}
                    className="whitespace-nowrap rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1.5 font-[family-name:var(--font-heading)] text-[10px] font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    Open details →
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function ADRWorkspace() {
  const { adrChoices, setSelectedItem } = useAdvisorStore();
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const rows = buildADRDecisionRows(ADRS, adrChoices);
  const decided = rows.filter((row) => row.status === 'Decided').length;
  const open = rows.length - decided;
  const highImpact = rows.filter((row) => row.impact === 'High').length;

  useEffect(() => {
    if (detailIndex === null) return;
    // Captured and marked handled, so the guided journey does not go back as well.
    const back = (event: KeyboardEvent) => { if (isPageEscape(event)) { event.preventDefault(); setDetailIndex(null); } };
    window.addEventListener('keydown', back, true);
    return () => window.removeEventListener('keydown', back, true);
  }, [detailIndex]);

  if (detailIndex !== null) {
    return (
      <div className="min-h-full bg-[var(--color-background)]">
        <div className="mx-auto max-w-[900px] px-5 pt-5 sm:px-10 sm:pt-7">
          <button
            type="button"
            onClick={() => setDetailIndex(null)}
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-3.5 py-2 font-[family-name:var(--font-heading)] text-[10.5px] font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            ← All architecture decisions
          </button>
        </div>
        <ADRDetail />
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[var(--color-surface-alt)] p-5 sm:p-[30px_40px_56px]">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Target architecture · decision register</div>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-[25px] font-semibold tracking-[-0.015em] text-[var(--color-text-primary)]">Architecture decisions</h2>
            <p className="mt-2 max-w-[680px] text-[13px] leading-[1.5] text-[var(--color-text-secondary)]">Review the full decision set at a glance, then open any ADR to compare options, capture the trade-offs, and change the selected approach.</p>
          </div>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <Pill className="border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-secondary)]">{rows.length} decisions</Pill>
            <Pill className="border-[rgba(31,138,91,0.3)] bg-[var(--color-success-bg)] text-[var(--color-success)]">{decided} decided</Pill>
            {open > 0 && (
              <Pill className="border-[rgba(var(--color-signal-rgb),0.25)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]">{open} open</Pill>
            )}
            <Pill className="border-[rgba(var(--color-signal-rgb),0.25)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]">{highImpact} high impact</Pill>
          </div>
        </div>
        <div className="mt-5">
          <DecisionTable
            rows={rows}
            onOpen={(index) => {
              setSelectedItem(index);
              setDetailIndex(index);
            }}
          />
        </div>
        <div className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-dashed border-[var(--color-border)] bg-[var(--color-card)] p-3.5 text-[11px] leading-[1.45] text-[var(--color-text-dim)]">
          <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary)]">How to use</span>
          <span>Use this register to see the entire architecture conversation. Details mode is where you make or revise an individual decision; your selection updates this table immediately.</span>
        </div>
      </div>
    </div>
  );
}
