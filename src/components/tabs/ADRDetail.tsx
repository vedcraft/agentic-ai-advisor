// SPDX-License-Identifier: Apache-2.0
// One architecture decision record with its options.
'use client';

import { useAdvisorStore } from '@/store/advisor-store';
import { ADRS } from '@/data';

const IMPACT_CONFIG: Record<string, { text: string; bg: string; border: string }> = {
  High: { text: 'text-[var(--color-primary)]', bg: 'bg-[var(--color-primary-bg)]', border: 'border-[rgba(var(--color-signal-rgb),0.3)]' },
  Medium: { text: 'text-[var(--color-warning)]', bg: 'bg-[var(--color-warning-bg)]', border: 'border-[rgba(199,121,0,0.3)]' },
  Low: { text: 'text-[var(--color-success)]', bg: 'bg-[var(--color-success-bg)]', border: 'border-[rgba(31,138,91,0.3)]' },
};

const EFFORT_CONFIG: Record<string, { text: string; bg: string; border: string }> = {
  High: { text: 'text-[var(--color-primary)]', bg: 'bg-[var(--color-primary-bg)]', border: 'border-[rgba(var(--color-signal-rgb),0.3)]' },
  Medium: { text: 'text-[var(--color-warning)]', bg: 'bg-[var(--color-warning-bg)]', border: 'border-[rgba(199,121,0,0.3)]' },
  Low: { text: 'text-[var(--color-success)]', bg: 'bg-[var(--color-success-bg)]', border: 'border-[rgba(31,138,91,0.3)]' },
};

function Badge({ label, config }: { label: string; config: { text: string; bg: string; border: string } }) {
  return (
    <span className={`font-[family-name:var(--font-mono)] text-[8.5px] font-bold ${config.text} ${config.bg} border ${config.border} rounded-full px-2 py-[2px]`}>
      {label.toUpperCase()}
    </span>
  );
}

export function ADRDetail() {
  const { selectedItemIndex, adrChoices, setAdrChoice } = useAdvisorStore();
  const adr = ADRS[selectedItemIndex];
  if (!adr) return null;

  const currentChoice = adrChoices[selectedItemIndex];
  const impactStyle = IMPACT_CONFIG[adr.impact] ?? IMPACT_CONFIG.Medium;

  return (
    <div className="p-5 sm:p-[30px_40px_56px] max-w-[900px] mx-auto">
      {/* Top label */}
      <div className="flex items-center gap-2.5">
        <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--color-primary)]">
          ADR-{adr.num}
        </span>
        <Badge label={`${adr.impact} impact`} config={impactStyle} />
        <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-muted)]">
          {adr.domain}
        </span>
      </div>

      {/* Title */}
      <h2 className="font-[family-name:var(--font-heading)] font-semibold text-[22px] sm:text-[27px] tracking-[-0.015em] text-[var(--color-text-primary)] mt-[9px]">
        {adr.title}
      </h2>

      {/* Context */}
      <p className="text-[13.5px] leading-[1.55] text-[var(--color-text-secondary)] mt-[9px] max-w-[680px]">
        {adr.context}
      </p>

      {/* Decision drivers */}
      <div className="mt-5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[13px] p-4">
        <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.08em] uppercase text-[var(--color-text-label)]">
          Decision drivers
        </div>
        <ul className="mt-2.5 space-y-1.5">
          {adr.drivers.map((driver, i) => (
            <li key={i} className="flex items-start gap-2 text-[12.5px] leading-[1.5] text-[#2A2A2A]">
              <span className="flex-none mt-1.5 w-[5px] h-[5px] rounded-full bg-[var(--color-primary)]" />
              {driver}
            </li>
          ))}
        </ul>
      </div>

      {/* Options */}
      <div className="mt-[22px]">
        <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
          Select approach
        </div>
        <div className="flex flex-col gap-3 mt-[11px]">
          {adr.options.map((opt, optIdx) => {
            const isChosen = optIdx === currentChoice;
            const effortStyle = EFFORT_CONFIG[opt.effort] ?? EFFORT_CONFIG.Medium;

            return (
              <div key={opt.id} className="contents">
                {isChosen ? (
                  <div className="border-[1.5px] border-[var(--color-primary)] bg-[var(--color-card)] rounded-[13px] shadow-[0_4px_14px_rgba(var(--color-signal-rgb),0.08)] overflow-hidden">
                    {/* Selected header */}
                    <div className="flex items-center gap-3.5 p-[14px_16px]">
                      <span className="flex-none font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.04em] text-[var(--color-primary)]">
                        Option {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-[family-name:var(--font-heading)] font-semibold text-[13.5px] text-[var(--color-text-primary)] leading-tight">
                          {opt.name}
                        </span>
                        <span className="block text-[11px] text-[var(--color-text-dim)] mt-0.5">
                          {opt.description}
                        </span>
                      </span>
                      <span className="flex-none flex items-center gap-[7px]">
                        <Badge label={`${opt.effort} effort`} config={effortStyle} />
                        <span className="w-[22px] h-[22px] rounded-full bg-[var(--color-primary)] text-white text-xs flex items-center justify-center">
                          ✓
                        </span>
                      </span>
                    </div>

                    {/* Expanded pros/cons/when */}
                    <div className="border-t border-[rgba(var(--color-signal-rgb),0.15)] px-4 pt-3.5 pb-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <div className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.08em] uppercase text-[var(--color-success)]">
                            Advantages
                          </div>
                          <ul className="mt-2 space-y-1">
                            {opt.pros.map((pro, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-[11px] leading-[1.45] text-[#2A2A2A]">
                                <span className="flex-none mt-1 w-[4px] h-[4px] rounded-full bg-[var(--color-success)]" />
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.08em] uppercase text-[var(--color-warning)]">
                            Trade-offs
                          </div>
                          <ul className="mt-2 space-y-1">
                            {opt.cons.map((con, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-[11px] leading-[1.45] text-[#2A2A2A]">
                                <span className="flex-none mt-1 w-[4px] h-[4px] rounded-full bg-[var(--color-warning)]" />
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="mt-3 flex items-start gap-[11px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-[10px_13px]">
                        <span className="font-[family-name:var(--font-mono)] text-[7.5px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)] flex-none pt-0.5">
                          Best when
                        </span>
                        <span className="text-[11px] leading-[1.45] text-[#494949]">
                          {opt.when}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setAdrChoice(selectedItemIndex, optIdx)}
                    className="w-full text-left flex items-center gap-3.5 border border-[var(--color-border)] bg-[var(--color-surface)] rounded-[13px] p-[14px_16px] cursor-pointer transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-surface-alt)]"
                  >
                    <span className="flex-none font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.04em] text-[#7A7A80]">
                      Option {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-[family-name:var(--font-heading)] font-semibold text-[13.5px] text-[#3A3A3E] leading-tight">
                        {opt.name}
                      </span>
                      <span className="block text-[11px] text-[var(--color-text-muted)] mt-0.5 line-clamp-2">
                        {opt.description}
                      </span>
                    </span>
                    <span className="flex-none flex items-center gap-[7px]">
                      <Badge label={`${opt.effort} effort`} config={effortStyle} />
                      <span className="w-[22px] h-[22px] rounded-full border-[1.5px] border-[#D4D4D8]" />
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Consequences */}
      <div className="mt-6 flex items-start gap-[11px] bg-[var(--color-ink)] rounded-[13px] p-[15px_18px]">
        <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.08em] uppercase text-[var(--color-primary-light)] flex-none pt-0.5">
          Consequences
        </span>
        <span className="text-xs leading-[1.5] text-white/80">
          {adr.consequences}
        </span>
      </div>

      {/* Related ADRs */}
      {adr.relatedAdrs && adr.relatedAdrs.length > 0 && (
        <div className="mt-5 flex items-start gap-[11px] border border-dashed border-[#D9D9D9] rounded-xl p-[13px_16px]">
          <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.08em] uppercase text-[var(--color-primary)] flex-none pt-0.5">
            Related ADRs
          </span>
          <span className="text-[11.5px] leading-[1.45] text-[#494949] flex flex-wrap gap-1.5">
            {adr.relatedAdrs.map((ref) => {
              const related = ADRS.find((a) => a.num === ref);
              return related ? (
                <span key={ref} className="inline-flex items-center gap-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-full px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-secondary)]">
                  ADR-{ref} {related.title}
                </span>
              ) : null;
            })}
          </span>
        </div>
      )}
    </div>
  );
}
