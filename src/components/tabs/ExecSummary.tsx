// SPDX-License-Identifier: Apache-2.0
// Executive one-page summary, built for printing.
'use client';

import { useEffect, useState } from 'react';

import { useAdvisorStore } from '@/store/advisor-store';
import { LAYERS } from '@/data';
import { calculateUseCaseMetrics, calculatePortfolioMetrics, calculateReadiness, calculateStackMix, formatCurrency, getMaturityRealizationFactor } from '@/services/calculations';
import { INDUSTRY_ROI_MULTIPLIERS } from '@/data/presets';
import { PrioritizationMatrix } from './PrioritizationMatrix';
import { AdoptionRoadmap } from './AdoptionRoadmap';

export function ExecSummary() {
  const [today, setToday] = useState<string | null>(null);
  const {
    orgName,
    industry,
    scope,
    currency,
    assumptions,
    planIncluded,
    maturityLevels,
    stackChoices,
    extraFrameworks,
    automateText,
    goalsText,
    constraintText,
    useCases,
  } = useAdvisorStore();

  const portfolio = calculatePortfolioMetrics(useCases, assumptions, planIncluded);
  const readiness = calculateReadiness(maturityLevels);
  const maturityFactor = getMaturityRealizationFactor(readiness.pct);
  const industryData = INDUSTRY_ROI_MULTIPLIERS[industry] ?? INDUSTRY_ROI_MULTIPLIERS['Generic'];
  const stackMix = calculateStackMix(LAYERS, stackChoices, extraFrameworks);
  const planCount = planIncluded.filter(Boolean).length;

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setToday(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const summaryRows = useCases.map((uc, i) => ({ uc, i }))
    .filter(({ i }) => planIncluded[i])
    .map(({ uc }) => {
      const m = calculateUseCaseMetrics(uc, assumptions);
      return {
        name: uc.title,
        dept: uc.dept,
        lever: uc.headline,
        annual: formatCurrency(m.annualBenefit, currency),
        invest: formatCurrency(m.yearOneInvest, currency),
        payback: `${m.paybackMonths.toFixed(1)} mo`,
        npv: formatCurrency(m.threeYearNpv, currency),
      };
    });
  const priorities = [
    { label: 'To automate', text: automateText.trim() },
    { label: 'Outcomes', text: goalsText.trim() },
    { label: 'Constraints', text: constraintText.trim() },
  ].filter((priority) => priority.text.length > 0);

  const handlePrint = () => {
    try { window.print(); } catch {}
  };

  return (
    <div className="flex-1 overflow-y-auto min-h-0 bg-[var(--color-surface-alt)]">
      <div data-print-area="" className="max-w-[1000px] mx-auto p-3 sm:p-[30px_36px_60px]">
        <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-[18px] shadow-[0_6px_30px_rgba(0,0,0,0.05)] overflow-hidden">

          {/* Black header band */}
          <div className="bg-[var(--color-ink)] text-white p-5 sm:p-[26px_32px] flex flex-col sm:flex-row items-start justify-between gap-5 sm:gap-6">
            <div className="min-w-0">
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--color-primary-light)]">
                Executive business case
              </div>
              <h2 className="font-[family-name:var(--font-heading)] font-semibold text-[22px] sm:text-[28px] tracking-[-0.015em] mt-[9px] leading-[1.1]">
                Agentic AI for {orgName}
              </h2>
              <div className="text-[12.5px] text-white/70 mt-2">
                {scope} · {industry} · {planCount} use cases in plan
              </div>
            </div>
            <div className="text-left sm:text-right flex-none">
              <button
                onClick={handlePrint}
                className="border border-white/30 bg-[var(--color-card)]/10 text-white rounded-full px-[18px] py-2 font-[family-name:var(--font-heading)] font-semibold text-[12.5px] cursor-pointer hover:bg-[var(--color-card)]/20 transition-colors"
              >
                Print / save PDF
              </button>
              <div className="font-[family-name:var(--font-mono)] text-[9.5px] text-white/55 mt-3">
                Prepared by Agentic AI Advisor
              </div>
              <div className="font-[family-name:var(--font-mono)] text-[9.5px] text-white/55 mt-3">
                {today ?? '—'}
              </div>
            </div>
          </div>

          {/* Portfolio KPI row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-[var(--color-border-light)] border-b border-[var(--color-border-light)]">
            {[
              { value: formatCurrency(portfolio.totalAnnual, currency), label: 'Annual benefit', accent: true },
              { value: formatCurrency(portfolio.totalNpv, currency), label: '3-year NPV', accent: false },
              { value: portfolio.totalRoi, label: '3-year ROI', accent: false },
              { value: portfolio.blendedPayback, label: 'Blended payback', accent: false },
              { value: `${portfolio.capacityFreed} FTE`, label: 'Capacity freed (FTE-eq)', accent: false },
            ].map((kpi, i) => (
              <div key={i} className="bg-[var(--color-card)] p-[18px_16px] sm:p-[22px_20px]">
                <div className={`font-[family-name:var(--font-heading)] font-bold text-[22px] sm:text-[28px] tracking-[-0.02em] leading-none truncate ${kpi.accent ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-primary)]'}`}>
                  {kpi.value}
                </div>
                <div className="text-[10.5px] text-[var(--color-text-dim)] mt-2">
                  {kpi.label}
                </div>
              </div>
            ))}
          </div>

          {/* Use case table */}
          <div className="p-4 sm:p-[24px_32px_8px]">
            <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)] mb-3.5">
              Use cases in plan
            </div>
            {/* Mobile: stacked cards so the key figures aren't hidden off-screen */}
            <div className="flex flex-col gap-2.5 sm:hidden">
              {summaryRows.map((row, i) => (
                <div key={i} className="border border-[var(--color-border-light)] rounded-[11px] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-[family-name:var(--font-heading)] font-semibold text-[13px] leading-tight text-[var(--color-text-primary)]">
                      {row.name}
                    </span>
                    <span className="flex-none font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--color-primary)]">
                      {row.annual}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[var(--color-text-dim)] mt-1">
                    {row.dept} · {row.lever}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 font-[family-name:var(--font-mono)] text-[10.5px] text-[#494949]">
                    <span>Invest {row.invest}</span>
                    <span>Payback {row.payback}</span>
                    <span>NPV {row.npv}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: full table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse">
                <thead>
                  <tr className="text-left">
                    {['Use case', 'Function', 'Lever', 'Annual benefit', 'Year-1 invest', 'Payback', '3-yr NPV'].map((h, i) => (
                      <th
                        key={h}
                        className={`font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[#A0A0A6] pb-2.5 px-2 whitespace-nowrap ${i >= 2 ? 'text-right' : ''} ${i === 0 ? 'pl-0' : ''} ${i === 6 ? 'pr-0' : ''}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {summaryRows.map((row, i) => (
                    <tr key={i} className="border-t border-[var(--color-border-light)]">
                      <td className="font-[family-name:var(--font-heading)] font-semibold text-[12.5px] text-[var(--color-text-primary)] py-3 pr-2 whitespace-nowrap">{row.name}</td>
                      <td className="text-xs text-[var(--color-text-dim)] py-3 px-2 whitespace-nowrap">{row.dept}</td>
                      <td className="font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--color-text-primary)] py-3 px-2 text-right whitespace-nowrap">{row.lever}</td>
                      <td className="font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--color-primary)] py-3 px-2 text-right whitespace-nowrap">{row.annual}</td>
                      <td className="font-[family-name:var(--font-mono)] text-xs text-[#494949] py-3 px-2 text-right whitespace-nowrap">{row.invest}</td>
                      <td className="font-[family-name:var(--font-mono)] text-xs text-[#494949] py-3 px-2 text-right whitespace-nowrap">{row.payback}</td>
                      <td className="font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--color-text-primary)] py-3 pl-2 whitespace-nowrap">{row.npv}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Prioritization matrix */}
          <div className="p-4 sm:p-[24px_32px] border-t border-[var(--color-border-light)]">
            <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)] mb-1">
              Prioritization matrix
            </div>
            <p className="text-[11.5px] text-[var(--color-text-dim)] mb-3.5">
              Every use case plotted by feasibility and speed to value; bubble size is business value. The shaded corner is the priority zone.
            </p>
            <PrioritizationMatrix useCases={useCases} />
          </div>

          {/* Adoption roadmap */}
          <div className="p-4 sm:p-[24px_32px] border-t border-[var(--color-border-light)]">
            <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)] mb-3.5">
              Adoption roadmap
            </div>
            <AdoptionRoadmap readinessPct={readiness.pct} />
          </div>

          {/* Readiness + Stack */}
          <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-[var(--color-border-light)] mt-3.5">
            <div className="p-5 sm:p-[22px_32px] border-b sm:border-b-0 sm:border-r border-[var(--color-border-light)]">
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
                Capability readiness
              </div>
              <div className="flex items-baseline gap-2.5 mt-2.5">
                <span className="font-[family-name:var(--font-heading)] font-bold text-[30px] text-[var(--color-text-primary)] leading-none">
                  {readiness.pct}%
                </span>
                <span className="text-xs text-[var(--color-text-dim)]">{readiness.label}</span>
              </div>
              {readiness.gaps.length > 0 && (
                <div className="text-xs text-[var(--color-text-secondary)] mt-3 leading-[1.5]">
                  <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-primary)]">
                    Priority gaps ·{' '}
                  </span>
                  {readiness.gaps.join(', ')}
                </div>
              )}
            </div>
            <div className="p-5 sm:p-[22px_32px]">
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
                Recommended platform mix
              </div>
              <div className="flex flex-wrap gap-[18px] mt-3 font-[family-name:var(--font-mono)] text-sm font-bold text-[var(--color-text-primary)]">
                <span>Azure {stackMix.azure}</span>
                <span>AWS {stackMix.aws}</span>
                <span>GCP {stackMix.gcp}</span>
                {stackMix.cross > 0 && <span>Other {stackMix.cross}</span>}
              </div>
              <div className="text-xs text-[var(--color-text-secondary)] mt-3 leading-[1.5]">
                {stackMix.note} · vendor-neutral across all {LAYERS.length} layers.
              </div>
            </div>
          </div>

          {/* Maturity gap analysis */}
          <div className="p-5 sm:p-[22px_32px] border-t border-[var(--color-border-light)]">
            <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)] mb-3">
              Risk adjustment & maturity impact
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Realization factor */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[11px] p-3.5">
                <div className="font-[family-name:var(--font-heading)] font-bold text-[22px] text-[var(--color-text-primary)] leading-none">
                  {Math.round(maturityFactor.factor * 100)}%
                </div>
                <div className="text-[10px] text-[var(--color-text-dim)] mt-1.5">Benefit realization factor</div>
                <div className="text-[10.5px] text-[var(--color-text-secondary)] mt-1.5 leading-[1.45]">
                  {maturityFactor.label}
                </div>
              </div>
              {/* Industry multiplier */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[11px] p-3.5">
                <div className="font-[family-name:var(--font-heading)] font-bold text-[22px] text-[var(--color-text-primary)] leading-none">
                  {industryData.productivityMultiplier.toFixed(2)}×
                </div>
                <div className="text-[10px] text-[var(--color-text-dim)] mt-1.5">{industry} productivity multiplier</div>
                <div className="text-[10.5px] text-[var(--color-text-secondary)] mt-1.5 leading-[1.45]">
                  {industryData.idcPrediction}
                </div>
              </div>
              {/* Regulatory overhead */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[11px] p-3.5">
                <div className="font-[family-name:var(--font-heading)] font-bold text-[22px] text-[var(--color-text-primary)] leading-none">
                  {Math.round(industryData.regulatoryOverhead * 100)}%
                </div>
                <div className="text-[10px] text-[var(--color-text-dim)] mt-1.5">Regulatory overhead</div>
                <div className="text-[10.5px] text-[var(--color-text-secondary)] mt-1.5 leading-[1.45]">
                  Automation ceiling: {Math.round(industryData.automationCeiling * 100)}% of FTE capacity
                </div>
              </div>
            </div>
            {/* Critical gaps with framework signals */}
            {readiness.gaps.length > 0 && (
              <div className="mt-3.5">
                <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.08em] uppercase text-[var(--color-primary)] mb-2">
                  Critical capability gaps
                </div>
                <div className="flex flex-col gap-1.5">
                  {readiness.gaps.map((gap) => {
                    const layerIdx = LAYERS.findIndex(l =>
                      l.name === gap || l.name.startsWith(gap.split(' ')[0])
                    );
                    const layer = layerIdx >= 0 ? LAYERS[layerIdx] : null;
                    const topSignal = layer?.maturitySignals?.[0];
                    return (
                      <div key={gap} className="flex items-start gap-2.5 bg-[var(--color-primary-bg)] border border-[rgba(var(--color-signal-rgb),0.15)] rounded-[9px] p-2.5">
                        <span className="flex-none font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)] pt-px">
                          ⚠
                        </span>
                        <span className="text-[11.5px] leading-[1.45] text-[#2A2A2A]">
                          <span className="font-semibold">{gap}</span>
                          {topSignal && (
                            <span className="text-[var(--color-text-dim)]">
                              {' '}— {topSignal.framework}: {topSignal.keyIndicator.toLowerCase()}
                            </span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {priorities.length > 0 && (
            <div className="p-5 sm:p-[22px_32px] border-t border-[var(--color-border-light)]">
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)] mb-3">
                Stated priorities
              </div>
              <div className="flex flex-col gap-2.5">
                {priorities.map((priority) => (
                  <div key={priority.label} className="flex flex-col sm:flex-row items-start gap-1 sm:gap-3">
                    <span className="flex-none w-[120px] pt-0.5 font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-primary)]">
                      {priority.label}
                    </span>
                    <span className="flex-1 text-[12.5px] leading-[1.55] text-[#2A2A2A]">
                      {priority.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="p-4 sm:px-8 border-t border-[var(--color-border-light)] flex flex-col sm:flex-row gap-1 sm:gap-0 sm:justify-between font-[family-name:var(--font-mono)] text-[9.5px] text-[#A0A0A6]">
            <span>Agentic AI Advisor</span>
            <span>Figures are risk-adjusted estimates · {assumptions.ambition} ambition · {assumptions.confidence} confidence</span>
          </div>

        </div>
      </div>
    </div>
  );
}
