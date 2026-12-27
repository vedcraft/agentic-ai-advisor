// SPDX-License-Identifier: Apache-2.0
// Sliders for the business case assumptions.
'use client';

import { useAdvisorStore } from '@/store/advisor-store';
import { AMBITION_OPTIONS, CONFIDENCE_OPTIONS } from '@/data';

export function AssumptionsStrip() {
  const { assumptions, updateAssumptions, currency } = useAdvisorStore();

  return (
    <div className="flex-none border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-[30px] py-3 flex items-end gap-6 flex-wrap">
      <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[#A0A0A6] pb-[5px]">
        Live model
      </div>

      {/* Revenue slider */}
      <label className="flex flex-col gap-1.5 min-w-[158px]">
        <span className="flex justify-between font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">
          <span>Revenue</span>
          <span className="text-[var(--color-text-primary)]">{currency}{assumptions.revenue}M</span>
        </span>
        <input
          type="range"
          min={50}
          max={5000}
          step={50}
          value={assumptions.revenue}
          onChange={(e) => updateAssumptions({ revenue: +e.target.value })}
          className="w-full"
        />
      </label>

      {/* FTEs slider */}
      <label className="flex flex-col gap-1.5 min-w-[150px]">
        <span className="flex justify-between font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">
          <span>People in scope</span>
          <span className="text-[var(--color-text-primary)]">{assumptions.ftes}</span>
        </span>
        <input
          type="range"
          min={20}
          max={5000}
          step={10}
          value={assumptions.ftes}
          onChange={(e) => updateAssumptions({ ftes: +e.target.value })}
          className="w-full"
        />
      </label>

      {/* Loaded cost slider */}
      <label className="flex flex-col gap-1.5 min-w-[140px]">
        <span className="flex justify-between font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">
          <span>Loaded cost</span>
          <span className="text-[var(--color-text-primary)]">{currency}{assumptions.loadedCost}K</span>
        </span>
        <input
          type="range"
          min={40}
          max={260}
          step={5}
          value={assumptions.loadedCost}
          onChange={(e) => updateAssumptions({ loadedCost: +e.target.value })}
          className="w-full"
        />
      </label>

      {/* Adoption ramp slider */}
      <label className="flex flex-col gap-1.5 min-w-[128px]">
        <span className="flex justify-between font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">
          <span>Adoption ramp</span>
          <span className="text-[var(--color-text-primary)]">{assumptions.adoption} mo</span>
        </span>
        <input
          type="range"
          min={1}
          max={18}
          step={1}
          value={assumptions.adoption}
          onChange={(e) => updateAssumptions({ adoption: +e.target.value })}
          className="w-full"
        />
      </label>

      {/* Ambition chips */}
      <div className="flex flex-col gap-1.5">
        <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">
          Ambition
        </span>
        <div className="flex gap-[5px]">
          {AMBITION_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => updateAssumptions({ ambition: opt })}
              className={`rounded-full px-[11px] py-[5px] text-[11px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                assumptions.ambition === opt
                  ? 'border border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-secondary)] hover:border-[var(--color-border)]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Confidence chips */}
      <div className="flex flex-col gap-1.5">
        <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">
          Confidence
        </span>
        <div className="flex gap-[5px]">
          {CONFIDENCE_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => updateAssumptions({ confidence: opt })}
              className={`rounded-full px-[11px] py-[5px] text-[11px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                assumptions.confidence === opt
                  ? 'border border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-secondary)] hover:border-[var(--color-border)]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
