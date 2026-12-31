// SPDX-License-Identifier: Apache-2.0
// Workspace header: tab bar and headline portfolio and readiness figures.
'use client';

import Link from 'next/link';
import { WorkspaceSaveStatus } from './WorkspacePersistence';
import { useAdvisorStore } from '@/store/advisor-store';
import { INDUSTRY_PRESETS, LAYERS, ADRS } from '@/data';
import { calculatePortfolioMetrics, calculateReadiness, calculateStackMix, formatCurrency } from '@/services/calculations';
import type { TabId } from '@/types';
import { TECHNICAL_DETAILS_ENABLED } from '@/services/feature-flags';

const TABS: { id: TabId; label: string }[] = [
  { id: 'case', label: 'Business case' },
  { id: 'assess', label: 'Capability Assessment' },
  { id: 'adr', label: 'Design Decisions (ADRs)' },
  { id: 'stack', label: 'Tech stack' },
  { id: 'architecture', label: 'Reference architecture' },
  { id: 'summary', label: 'Exec summary' },
];

// Phones show the label and figure on one line and leave the explanation to the tab itself.
const FIGURES = 'max-sm:flex max-sm:flex-wrap max-sm:items-center max-sm:gap-x-3';

export function Header() {
  const { activeTab, setTab, editInputs, startJourney, orgName, industry, currency, assumptions, maturityLevels, stackChoices, extraFrameworks, planIncluded, adrChoices, useCases, showTechnicalDetails, toggleTechnicalDetails } = useAdvisorStore();
  
  const portfolio = calculatePortfolioMetrics(useCases, assumptions, planIncluded);
  const readiness = calculateReadiness(maturityLevels);
  const stackMix = calculateStackMix(LAYERS, stackChoices, extraFrameworks);
  const preset = INDUSTRY_PRESETS[industry];
  const tagline = preset?.tagline ?? '';
  const planCount = planIncluded.filter(Boolean).length;
  const showPortfolio = activeTab === 'case' || activeTab === 'summary';

  return (
    // Below md the header box dissolves, so the tab bar can stay pinned while the rest scrolls away.
    <header className="max-md:contents md:flex-none md:border-b md:border-[var(--color-border)] md:bg-[var(--color-background)] md:px-[30px] md:pt-[15px]">
      <div className="max-md:px-4 max-md:pt-3 flex flex-col sm:flex-row items-start justify-between gap-2 sm:gap-6">
        <div className="min-w-0 w-full sm:w-auto max-sm:flex max-sm:flex-wrap max-sm:items-center max-sm:justify-between max-sm:gap-x-3 max-sm:gap-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden sm:inline-block h-[9px] w-[9px] rounded-[2px] bg-[var(--color-signal)]" />
            <span className="hidden sm:inline font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
              Vedcraft · Agentic AI Advisor
            </span>
            <WorkspaceSaveStatus />
          </div>
          <div className="max-sm:contents sm:mt-[7px] sm:flex sm:flex-wrap sm:items-baseline sm:gap-[11px]">
            <h1 className="max-sm:-order-1 max-sm:min-w-[35%] max-sm:flex-1 max-sm:truncate font-[family-name:var(--font-heading)] text-[19px] sm:text-[21px] font-semibold text-[var(--color-text-primary)]">
              {orgName}
            </h1>
            <span className="max-sm:hidden font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.06em] text-[var(--color-text-label)]">
              {tagline}
            </span>
            <div className="flex w-full gap-2 overflow-x-auto [scrollbar-width:none] sm:contents [&::-webkit-scrollbar]:hidden [&>*]:flex-none max-sm:[&>*]:py-2">
            <button
              type="button"
              onClick={editInputs}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-text-primary)]"
            >
              Edit inputs
            </button>
            
            {TECHNICAL_DETAILS_ENABLED && <button type="button" onClick={toggleTechnicalDetails} aria-pressed={showTechnicalDetails} className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">Technical details</button>}
            <Link href="/dashboard" className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">Dashboard</Link>
            <button
              type="button"
              onClick={() => startJourney(true)}
              className="rounded-full border border-[rgba(var(--color-signal-rgb),0.25)] bg-[var(--color-primary-bg)] px-3 py-1 text-[11px] font-medium text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white"
            >
              Guided steps
            </button>
            </div>
          </div>
        </div>

        <div className="flex-none w-full sm:w-auto pt-0.5 text-left sm:text-right">
          {showPortfolio && (
            <div className={FIGURES}>
              <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-label)]">
                Portfolio impact · {planCount} in plan
              </div>
              <div className="sm:mt-[5px] flex items-baseline justify-start sm:justify-end gap-2">
                <span className="font-[family-name:var(--font-heading)] text-[19px] font-semibold text-[var(--color-primary)]">
                  {formatCurrency(portfolio.totalAnnual, currency)}
                </span>
                <span className="text-[11px] text-[var(--color-text-dim)]">annual benefit</span>
              </div>
              <div className="max-sm:hidden mt-[3px] text-[10.5px] text-[var(--color-text-dim)]">
                Payback {portfolio.blendedPayback} · NPV {formatCurrency(portfolio.totalNpv, currency)} · ROI {portfolio.totalRoi}
              </div>
            </div>
          )}
          {activeTab === 'assess' && (
            <div className={FIGURES}>
              <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-label)]">
                Overall readiness
              </div>
              <div className="sm:mt-1.5 flex items-center justify-start sm:justify-end gap-2.5">
                <div className="h-2 w-[148px] overflow-hidden rounded-full bg-[var(--color-border-light)]">
                  <div
                    className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-300"
                    style={{ width: `${readiness.pct}%` }}
                  />
                </div>
                <span className="font-[family-name:var(--font-heading)] text-[15px] font-semibold text-[var(--color-text-primary)]">
                  {readiness.pct}%
                </span>
              </div>
              <div className="max-sm:hidden mt-1 text-[10.5px] text-[var(--color-text-dim)]">{readiness.label}</div>
            </div>
          )}
          {activeTab === 'stack' && (
            <div className={FIGURES}>
              <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-label)]">
                Selected stack mix
              </div>
              <div className="sm:mt-1.5 flex items-center justify-start sm:justify-end gap-[7px] font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--color-text-primary)]">
                <span>Azure {stackMix.azure}</span>
                <span className="text-[var(--color-text-muted)]">/</span>
                <span>AWS {stackMix.aws}</span>
                <span className="text-[var(--color-text-muted)]">/</span>
                <span>GCP {stackMix.gcp}</span>
                {stackMix.cross > 0 && (
                  <>
                    <span className="text-[var(--color-text-muted)]">/</span>
                    <span>Other {stackMix.cross}</span>
                  </>
                )}
              </div>
              <div className="max-sm:hidden mt-1 text-[10.5px] text-[var(--color-text-dim)]">{stackMix.note}</div>
            </div>
          )}
          {activeTab === 'adr' && (() => {
            const decided = ADRS.filter((adr, index) => adr.options[adrChoices[index]]).length;
            const highImpact = ADRS.filter((a) => a.impact === 'High').length;
            const domains = [...new Set(ADRS.map((a) => a.domain))];
            return (
              <div className={FIGURES}>
                <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-label)]">
                  Architecture decisions
                </div>
                <div className="sm:mt-1.5 flex items-center justify-start sm:justify-end gap-[7px] font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--color-text-primary)]">
                  <span>{decided} ADRs</span>
                  <span className="text-[var(--color-text-muted)]">/</span>
                  <span>{highImpact} high-impact</span>
                  <span className="text-[var(--color-text-muted)]">/</span>
                  <span>{domains.length} domains</span>
                </div>
                <div className="max-sm:hidden mt-1 text-[10.5px] text-[var(--color-text-dim)]">
                  {domains.join(' · ')}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      <div data-pinned-bar="" className="mt-1 md:mt-3.5 max-md:sticky max-md:top-0 max-md:z-20 max-md:border-b max-md:border-[var(--color-border)] max-md:bg-[var(--color-background)] md:relative">
        <div data-pinned-strip="" className="flex items-center gap-[22px] md:gap-0 overflow-x-auto px-4 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              className={`flex-none md:mr-[30px] border-0 border-b-[3px] bg-transparent px-0 py-[11px] font-[family-name:var(--font-heading)] text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-[var(--color-primary)] text-[var(--color-text-primary)]'
                  : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[var(--color-background)] to-transparent md:hidden" />
      </div>
    </header>
  );
}
