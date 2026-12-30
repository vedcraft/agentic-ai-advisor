// SPDX-License-Identifier: Apache-2.0
// Financials and detail for one use case.
'use client';

import { useAdvisorStore } from '@/store/advisor-store';
import { calculateUseCaseMetrics, calculateIndustryAdjustedMetrics, calculateReadiness, formatCurrency } from '@/services/calculations';

export function BusinessCaseDetail() {
  const { selectedItemIndex, assumptions, planIncluded, togglePlanItem, currency, industry, maturityLevels, useCases } = useAdvisorStore();
  const uc = useCases[selectedItemIndex];
  if (!uc) return null;

  const metrics = calculateUseCaseMetrics(uc, assumptions);
  const readiness = calculateReadiness(maturityLevels);
  const adjusted = calculateIndustryAdjustedMetrics(uc, assumptions, industry, readiness.pct);
  const inPlan = planIncluded[selectedItemIndex];

  // Build KPI tiles
  const kpiTiles = [
    { value: formatCurrency(metrics.annualBenefit, currency), label: `Annual ${uc.kind === 'cost' ? 'cost reduction' : 'revenue uplift'} (risk-adjusted)`, accent: true },
    { value: formatCurrency(metrics.threeYearNpv, currency), label: '3-year NPV (10% discount)', accent: false },
    { value: `${Math.round(metrics.threeYearRoi)}%`, label: '3-year return on investment', accent: false },
    { value: `${metrics.paybackMonths.toFixed(1)} mo`, label: 'Payback period', accent: false },
    { value: formatCurrency(metrics.yearOneInvest, currency), label: 'Year-1 investment', accent: false },
    {
      value: uc.kind === 'cost'
        ? `${Math.round(metrics.capacityFreed)} FTE`
        : formatCurrency(assumptions.revenue * 1_000_000 * (uc.revShare ?? 0), currency),
      label: uc.kind === 'cost'
        ? `Capacity freed (${Math.round(metrics.capacityFreed * 1800).toLocaleString()} hrs/yr)`
        : 'Annual revenue under influence',
      accent: false,
    },
    { value: `${assumptions.adoption} mo`, label: 'Adoption period', accent: false },
    { value: assumptions.confidence, label: 'Confidence applied', accent: false },
  ];

  // Calculation explanation
  const calcText = uc.kind === 'cost'
    ? `${Math.round(assumptions.ftes * (uc.ftesShare ?? 0))} of ${assumptions.ftes} in-scope FTEs in ${uc.dept} × ${currency}${assumptions.loadedCost}K loaded cost × ${Math.round((uc.capacityGain ?? 0) * 100)}% capacity freed × ${assumptions.ambition} ambition, risk-adjusted to ${assumptions.confidence} confidence.`
    : `${currency}${assumptions.revenue}M revenue × ${Math.round((uc.revShare ?? 0) * 100)}% influenced × ${Math.round((uc.revLift ?? 0) * 100)}% net uplift × ${assumptions.ambition} ambition, risk-adjusted to ${assumptions.confidence} confidence.`;

  // Value ramp (cumulative Y1, Y2, Y3)
  const rampMonths = assumptions.adoption;
  const y1Benefit = metrics.annualBenefit * (12 - rampMonths / 2) / 12;
  const cumulative = [y1Benefit, y1Benefit + metrics.annualBenefit, y1Benefit + metrics.annualBenefit * 2];
  const cumMax = cumulative[2] || 1;
  const rampBars = cumulative.map((c, i) => ({
    label: `Y${i + 1}`,
    value: formatCurrency(c, currency),
    pct: Math.max(3, Math.round((c / cumMax) * 100)),
  }));

  return (
    <div className="p-5 sm:p-[30px_40px_56px] max-w-[940px] mx-auto">
      {/* Top badges */}
      <div className="flex items-center gap-2.5">
        <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.08em] uppercase text-white bg-[var(--color-ink)] rounded-full px-2.5 py-[3px]">
          {uc.dept}
        </span>
        <span className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.06em] uppercase text-[var(--color-primary)] bg-[var(--color-primary-bg)] border border-[rgba(var(--color-signal-rgb),0.25)] rounded-full px-[9px] py-[2px]">
          {uc.valueArea}
        </span>
        <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--color-primary)]">
          Business case
        </span>
        {inPlan ? (
          <span className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.06em] uppercase text-[var(--color-success)] bg-[var(--color-success-bg)] border border-[rgba(31,138,91,0.3)] rounded-full px-[9px] py-[2px]">
            In plan
          </span>
        ) : (
          <span className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-muted)] bg-[#F0F0F2] border border-[#E0E0E4] rounded-full px-[9px] py-[2px]">
            Not in plan
          </span>
        )}
      </div>

      {/* Title */}
      <h2 className="font-[family-name:var(--font-heading)] font-semibold text-[22px] sm:text-[28px] tracking-[-0.018em] text-[var(--color-text-primary)] mt-[11px] leading-[1.1]">
        {uc.title}
      </h2>

      {/* Hero metric */}
      <div className="flex flex-wrap items-baseline gap-3 mt-4 pb-5 border-b border-[var(--color-border-light)]">
        <span className="font-[family-name:var(--font-heading)] font-bold text-[34px] sm:text-[46px] tracking-[-0.02em] text-[var(--color-primary)] leading-none">
          {uc.headline}
        </span>
        <span className="text-[13px] text-[var(--color-text-secondary)] max-w-[260px] leading-snug">
          {uc.metricLabel}
          <span className="block text-[11px] text-[var(--color-text-dim)]">Assumption. Validate with your own data.</span>
        </span>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-[22px]">
        {kpiTiles.map((tile, i) => (
          <div key={i} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[13px] p-[14px_15px]">
            <div className={`font-[family-name:var(--font-heading)] font-semibold text-[22px] tracking-[-0.01em] leading-none ${tile.accent ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-primary)]'}`}>
              {tile.value}
            </div>
            <div className="text-[10px] text-[var(--color-text-dim)] mt-[7px] leading-snug">
              {tile.label}
            </div>
          </div>
        ))}
      </div>

      {/* Calculation transparency */}
      <div className="mt-[18px] flex items-start gap-[11px] bg-[var(--color-ink)] rounded-[13px] p-[15px_18px]">
        <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.08em] uppercase text-[var(--color-primary-light)] flex-none pt-0.5">
          How it&apos;s calculated
        </span>
        <span className="text-xs leading-[1.5] text-white/80">
          {calcText}
        </span>
      </div>

      {/* Industry & maturity adjustment */}
      {adjusted.adjustedAnnualBenefit !== metrics.annualBenefit && (
        <div className="mt-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[13px] p-[14px_16px]">
          <div className="flex items-baseline justify-between">
            <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.08em] uppercase text-[var(--color-text-label)]">
              Industry-adjusted estimate
            </div>
            <div className="font-[family-name:var(--font-heading)] font-semibold text-[18px] text-[var(--color-primary)]">
              {formatCurrency(adjusted.adjustedAnnualBenefit, currency)}
              <span className="text-[11px] text-[var(--color-text-dim)] font-normal ml-1.5">/ year</span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 mt-2.5">
            <div className="flex items-start gap-2.5">
              <span className="flex-none font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-muted)] pt-px w-[90px]">
                Industry
              </span>
              <span className="text-[11.5px] leading-[1.45] text-[#494949]">
                {adjusted.industryNote}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="flex-none font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-muted)] pt-px w-[90px]">
                Readiness
              </span>
              <span className="text-[11.5px] leading-[1.45] text-[#494949]">
                {readiness.pct}% capability readiness — {adjusted.maturityNote.toLowerCase()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Problem / Signal / Opportunity */}
      <div className="grid gap-3.5 mt-6">
        {[
          { label: 'Problem', color: 'text-[var(--color-primary)]', text: uc.problem },
          { label: 'To verify', color: 'text-[var(--color-warning)]', text: uc.signal },
          { label: 'Opportunity', color: 'text-[var(--color-success)]', text: uc.opportunity },
        ].map((row) => (
          <div key={row.label} className="flex gap-3.5 items-start">
            <span className={`flex-none w-24 font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.08em] uppercase ${row.color} pt-[3px]`}>
              {row.label}
            </span>
            <span className="flex-1 text-[13px] leading-[1.55] text-[#2A2A2A]">
              {row.text}
            </span>
          </div>
        ))}
      </div>

      {/* Value ramp */}
      <div className="mt-[26px]">
        <div className="flex items-baseline justify-between mb-[13px]">
          <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
            Cumulative gross value
          </div>
          <div className="text-[11px] text-[var(--color-text-dim)]">
            Investment recouped in {metrics.paybackMonths.toFixed(1)} mo
          </div>
        </div>
        <div className="flex flex-col gap-[9px]">
          {rampBars.map((bar) => (
            <div key={bar.label} className="flex items-center gap-3">
              <span className="flex-none w-7 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-text-label)]">
                {bar.label}
              </span>
              <div className="flex-1 h-[22px] rounded-md bg-[#F0F0F2] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-primary)] rounded-md transition-all duration-300"
                  style={{ width: `${bar.pct}%` }}
                />
              </div>
              <span className="flex-none w-16 text-right font-[family-name:var(--font-mono)] text-[11px] font-bold text-[var(--color-text-primary)]">
                {bar.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Agent workflow */}
      <div className="mt-[26px]">
        <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)] mb-[11px]">
          Agent workflow
        </div>
        <div className="flex flex-col gap-2">
          {uc.steps.map((step, i) => (
            <div key={i} className="flex items-start gap-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[11px] p-[11px_14px]">
              <span className="flex-none w-[22px] h-[22px] rounded-md bg-[var(--color-text-primary)] text-white font-[family-name:var(--font-mono)] text-[10px] font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="flex-1 text-xs leading-[1.45] text-[#2A2A2A] pt-0.5">
                {step}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Plan action */}
      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={() => togglePlanItem(selectedItemIndex)}
          className={`rounded-full px-[22px] py-[11px] font-[family-name:var(--font-heading)] font-semibold text-[13px] cursor-pointer transition-colors ${
            inPlan
              ? 'bg-[var(--color-card)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-gray-50'
              : 'bg-[var(--color-primary)] text-white border border-[var(--color-primary)] hover:bg-[var(--color-signal-dark)]'
          }`}
        >
          {inPlan ? 'Remove from plan' : 'Add to plan'}
        </button>
        <span className="text-[11.5px] text-[var(--color-text-muted)]">
          Changing the plan updates the totals and summary.
        </span>
      </div>
    </div>
  );
}
