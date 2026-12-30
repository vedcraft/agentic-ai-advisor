// SPDX-License-Identifier: Apache-2.0
// Business case tab: portfolio table, totals and use case detail.
'use client';

import { useState, type ReactNode } from 'react';
import { buildBusinessCaseRows, type BusinessCaseRow } from '@/services/business-case-catalog';
import { calculatePortfolioMetrics, formatCurrency } from '@/services/calculations';
import { useAdvisorStore } from '@/store/advisor-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { useAssumptionFields } from '@/store/assumption-fields';
import { BusinessCaseDetail } from './BusinessCaseDetail';
import { DecisionTrace } from './TypeSafeDecisionTrace';
import { RetrievedMemoryInsights } from './RetrievedMemoryInsights';

function Pill({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-[3px] font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase tracking-[0.04em] ${className}`}>
      {children}
    </span>
  );
}

function BusinessCaseTable({
  rows,
  currency,
  onOpen,
}: {
  rows: BusinessCaseRow[];
  currency: string;
  onOpen: (index: number) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-[12px] border border-[var(--color-border)] bg-white">
      <table className="w-full min-w-[980px] border-collapse">
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)] text-left">
            {['Case', 'Business case', 'Area', 'Annual benefit', '3-year NPV', 'Payback', 'Plan', ''].map((heading) => (
              <th key={heading} className="px-3 py-3 font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-label)]">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.num} className="border-b border-[var(--color-border-light)] last:border-b-0 hover:bg-[var(--color-surface-alt)]">
              <td className="px-3 py-3 align-top font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">
                {row.num}
              </td>
              <td className="max-w-[250px] px-3 py-3 align-top font-[family-name:var(--font-heading)] text-[12px] font-semibold leading-[1.35] text-[var(--color-text-primary)]">
                {row.title}
              </td>
              <td className="max-w-[170px] px-3 py-3 align-top text-[10.5px] leading-[1.35] text-[var(--color-text-dim)]">
                <span className="block">{row.department}</span>
                <span className="mt-1 block font-[family-name:var(--font-mono)] text-[8px] uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                  {row.valueArea}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-3 align-top font-[family-name:var(--font-mono)] text-[11px] font-bold text-[var(--color-text-primary)]">
                {formatCurrency(row.annualBenefit, currency)}
              </td>
              <td className="whitespace-nowrap px-3 py-3 align-top font-[family-name:var(--font-mono)] text-[11px] font-bold text-[var(--color-text-primary)]">
                {formatCurrency(row.threeYearNpv, currency)}
              </td>
              <td className="whitespace-nowrap px-3 py-3 align-top font-[family-name:var(--font-mono)] text-[10.5px] text-[var(--color-text-secondary)]">
                {row.paybackMonths.toFixed(1)} mo
              </td>
              <td className="px-3 py-3 align-top">
                <Pill className={row.inPlan
                  ? 'border-[color-mix(in srgb, var(--color-success) 30%, transparent)] bg-[var(--color-success-bg)] text-[var(--color-success)]'
                  : 'border-[#E0E0E4] bg-[#F0F0F2] text-[var(--color-text-muted)]'}
                >
                  {row.inPlan ? 'In plan' : 'Not in plan'}
                </Pill>
              </td>
              <td className="px-3 py-3 text-right align-top">
                <button
                  type="button"
                  onClick={() => onOpen(row.index)}
                  className="whitespace-nowrap rounded-full border border-[#D7D7DB] bg-white px-3 py-1.5 font-[family-name:var(--font-heading)] text-[10px] font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  Open details →
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface BusinessCaseWorkspaceProps {
  /**
   * When provided, lets a containing experience own the detail navigation.
   * The full workspace keeps using the component's local state.
   */
  detailIndex?: number | null;
  onDetailIndexChange?: (index: number | null) => void;
}

export function BusinessCaseWorkspace({ detailIndex: controlledDetailIndex, onDetailIndexChange }: BusinessCaseWorkspaceProps) {
  const [uncontrolledDetailIndex, setUncontrolledDetailIndex] = useState<number | null>(null);
  const { assumptions, currency, decisionTrace, desiredUseCaseCount = 6, planIncluded, recommendationError, recommendationStatus, revealedUseCaseCount, setSelectedItem, useCases, showTechnicalDetails } = useAdvisorStore();
  useScreenFields(useAssumptionFields());
  const detailIndex = controlledDetailIndex === undefined ? uncontrolledDetailIndex : controlledDetailIndex;
  const setDetailIndex = (index: number | null) => {
    if (controlledDetailIndex === undefined) setUncontrolledDetailIndex(index);
    onDetailIndexChange?.(index);
  };
  const isGenerating = recommendationStatus === 'generating';
  const isReferenceCatalog = !useCases.some((useCase) => useCase.discovery);
  const visibleUseCases = isGenerating ? useCases.slice(0, revealedUseCaseCount) : useCases;
  const visiblePlan = planIncluded.slice(0, visibleUseCases.length);
  const rows = buildBusinessCaseRows(visibleUseCases, assumptions, visiblePlan);
  const portfolio = calculatePortfolioMetrics(visibleUseCases, assumptions, visiblePlan);
  const includedCount = rows.filter((row) => row.inPlan).length;
  const generationTotal = isGenerating ? desiredUseCaseCount : useCases.length;
  const progress = Math.round((revealedUseCaseCount / Math.max(1, generationTotal)) * 100);

  const openDetails = (index: number) => {
    setSelectedItem(index);
    setDetailIndex(index);
  };

  if (detailIndex !== null) {
    return (
      <div className="min-h-full bg-white">
        <div className="mx-auto max-w-[940px] px-5 pt-5 sm:px-10 sm:pt-7">
          <button
            type="button"
            onClick={() => setDetailIndex(null)}
            className="rounded-full border border-[#D7D7DB] bg-white px-3.5 py-2 font-[family-name:var(--font-heading)] text-[10.5px] font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            ← All business cases
          </button>
        </div>
        <BusinessCaseDetail />
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[var(--color-surface-alt)] p-5 pb-24 sm:p-[30px_40px_88px]">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">
              Business value · {isReferenceCatalog ? 'reference catalog' : 'tailored portfolio'}
            </div>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-[25px] font-semibold tracking-[-0.015em] text-[var(--color-text-primary)]">
              {isGenerating ? 'Building your business cases' : isReferenceCatalog ? 'Reference use-case catalog' : 'Business case portfolio'}
            </h2>
            <p className="mt-2 max-w-[680px] text-[13px] leading-[1.5] text-[var(--color-text-secondary)]">
              {isGenerating
                ? revealedUseCaseCount === 0
                  ? 'Interpreting your priorities, evaluating reference patterns, and generating a tailored portfolio.'
                  : `Scoring and adding each opportunity as it becomes ready — ${revealedUseCaseCount} of ${generationTotal} complete.`
                : isReferenceCatalog
                  ? 'Explore representative agentic AI patterns and their modeled value. These examples are a starting point—not recommendations generated from your current inputs.'
                  : 'Compare every modeled opportunity at a glance, then open any business case to inspect its value drivers, assumptions, and agent workflow.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <Pill className="border-[var(--color-border)] bg-white text-[var(--color-text-secondary)]">
              {rows.length} business cases
            </Pill>
            <Pill className="border-[color-mix(in srgb, var(--color-success) 30%, transparent)] bg-[var(--color-success-bg)] text-[var(--color-success)]">
              {includedCount} in plan
            </Pill>
            <Pill className="border-[rgba(var(--color-signal-rgb),0.25)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]">
              {formatCurrency(portfolio.totalAnnual, currency)} annual value
            </Pill>
            <Pill className="border-[rgba(var(--color-signal-rgb),0.25)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]">
              {formatCurrency(portfolio.totalNpv, currency)} 3-year NPV
            </Pill>
          </div>
        </div>
        {isGenerating && (
          <div className="mt-5 overflow-hidden rounded-[12px] border border-[rgba(var(--color-signal-rgb),0.25)] bg-white p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-primary)] border-r-transparent" />
                <div>
                  <div className="font-[family-name:var(--font-heading)] text-[13px] font-semibold text-[var(--color-text-primary)]">
                    {revealedUseCaseCount === 0 ? 'Generating tailored opportunities' : 'Revealing the portfolio'}
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-[var(--color-text-muted)]">
                    {revealedUseCaseCount === 0 ? 'Enterprise Advisor AI Agent is analyzing your inputs.' : `${revealedUseCaseCount} of ${generationTotal} business cases ready`}
                  </div>
                </div>
              </div>
              <span className="font-[family-name:var(--font-mono)] text-[11px] font-bold text-[var(--color-primary)]">{progress}%</span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--color-primary-bg)]">
              <div className="h-full rounded-full bg-[var(--color-primary)] transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
        {recommendationStatus === 'error' && recommendationError && (
          <div className="mt-5 rounded-[12px] border border-amber-200 bg-amber-50 p-4 text-amber-950" role="status">
            <div className="font-[family-name:var(--font-heading)] text-[13px] font-semibold">
              Tailored generation unavailable · {isReferenceCatalog ? 'reference catalog shown' : 'previous portfolio preserved'}
            </div>
            <div className="mt-1.5 text-[11.5px] leading-[1.5] text-amber-900">{recommendationError}</div>
          </div>
        )}
        <RetrievedMemoryInsights />
        {rows.length > 0 && (
          <div className="mt-5 animate-fade-in-up">
            <BusinessCaseTable rows={rows} currency={currency} onOpen={openDetails} />
          </div>
        )}
        {!isGenerating && showTechnicalDetails && decisionTrace && <DecisionTrace trace={decisionTrace} />}
        <div className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-dashed border-[#D7D7DB] bg-white p-3.5 text-[11px] leading-[1.45] text-[var(--color-text-dim)]">
          <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary)]">
            How to use
          </span>
          <span>
            Compare the modeled portfolio here, then open a business case to inspect its assumptions and add or remove it from the plan.
          </span>
        </div>
      </div>
    </div>
  );
}
