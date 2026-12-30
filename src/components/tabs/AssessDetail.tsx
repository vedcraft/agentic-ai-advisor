// SPDX-License-Identifier: Apache-2.0
// Capability Assessment tab: rate the maturity of each layer.
'use client';

import { useEffect, useRef } from 'react';
import { useAdvisorStore } from '@/store/advisor-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { LAYERS, LEVEL_LABELS } from '@/data';
import { isPageEscape } from '@/lib/escape';
import { MaturitySunburst } from './MaturitySunburst';
import { ContextGraphView } from './ContextGraphView';
import { OpenDataStackView } from './OpenDataStackView';

export function AssessDetail() {
  const { selectedItemIndex, maturityLevels, setMaturityLevel, setSelectedItem } = useAdvisorStore();
  useScreenFields(LAYERS.map((layer, index) => ({ id: `maturity${layer.num}`, label: `${layer.name} maturity`, value: LEVEL_LABELS[maturityLevels[index]], options: LEVEL_LABELS, set: (label: string) => setMaturityLevel(index, LEVEL_LABELS.indexOf(label)) })));
  const layer = LAYERS[selectedItemIndex];
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Escape returns from the layer details to the overview at the top.
    const back = (event: KeyboardEvent) => {
      if (!isPageEscape(event)) return;
      for (let element = root.current?.parentElement; element; element = element.parentElement) {
        if (!element.scrollTop) continue;
        // Marked handled, so the guided journey does not go back as well.
        event.preventDefault();
        element.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', back, true);
    return () => window.removeEventListener('keydown', back, true);
  }, []);
  if (!layer) return null;

  const currentLevel = maturityLevels[selectedItemIndex];
  const levelDesc = layer.levelDescriptions?.[currentLevel];
  const signals = layer.maturitySignals;

  return (
    <div ref={root} className="p-5 sm:p-[30px_40px_56px] max-w-[1120px] mx-auto">
      {/* Radial maturity sunburst */}
      <div className="mb-8">
        <MaturitySunburst
          maturityLevels={maturityLevels}
          selectedIndex={selectedItemIndex}
          onSelectLayer={setSelectedItem}
        />
      </div>

      <div id="layer-detail" className="max-w-[900px] mx-auto scroll-mt-5">
        {/* Top label */}
        <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--color-primary)]">
          Capability maturity · Layer {layer.num}
        </div>

        {/* Title */}
        <h2 className="font-[family-name:var(--font-heading)] font-semibold text-[22px] sm:text-[27px] tracking-[-0.015em] text-[var(--color-text-primary)] mt-[9px]">
          {layer.name}
        </h2>

        {/* Subtitle */}
        <p className="text-[13.5px] leading-[1.55] text-[var(--color-text-secondary)] mt-[9px] max-w-[680px]">
          {layer.sub}
        </p>

        {/* Two info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[13px] p-4">
            <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.08em] uppercase text-[var(--color-success)]">
              Target state
            </div>
            <p className="text-[12.5px] leading-[1.5] text-[#2A2A2A] mt-[9px]">
              {layer.best}
            </p>
          </div>
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[13px] p-4">
            <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.08em] uppercase text-[var(--color-warning)]">
              Common gap in the baseline
            </div>
            <p className="text-[12.5px] leading-[1.5] text-[#2A2A2A] mt-[9px]">
              {layer.gap}
            </p>
          </div>
        </div>

        {layer.num === '07' && <ContextGraphView />}
        {layer.num === '08' && <OpenDataStackView />}

        {/* Maturity selector */}
        <div className="mt-[26px]">
          <div className="flex items-baseline justify-between">
            <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
              Set current maturity
            </div>
            <div className="font-[family-name:var(--font-heading)] font-semibold text-base text-[var(--color-primary)]">
              {LEVEL_LABELS[currentLevel]}
            </div>
          </div>
          <div className="flex gap-[7px] mt-[11px]">
            {LEVEL_LABELS.map((label, idx) => (
              <button
                key={idx}
                onClick={() => setMaturityLevel(selectedItemIndex, idx)}
                className={`flex-1 rounded-[9px] py-[11px] px-1.5 cursor-pointer text-[10.5px] font-medium leading-tight transition-colors ${
                  idx <= currentLevel
                    ? 'border border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-muted)] hover:border-[var(--color-border)] hover:text-[var(--color-text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Level description — what this level looks like for this layer */}
          {levelDesc && (
            <div className="mt-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[10px] p-3">
              <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.08em] uppercase text-[var(--color-text-label)]">
                What &ldquo;{LEVEL_LABELS[currentLevel]}&rdquo; looks like here
              </div>
              <p className="text-[12px] leading-[1.5] text-[#2A2A2A] mt-1.5">
                {levelDesc}
              </p>
            </div>
          )}
        </div>

        {/* Impact box */}
        <div className="mt-6 flex items-start gap-[11px] bg-[var(--color-ink)] rounded-[13px] p-[15px_18px]">
          <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.08em] uppercase text-[var(--color-primary-light)] flex-none pt-0.5">
            Architecture impact
          </span>
          <span className="text-xs leading-[1.5] text-white/80">
            {layer.impact}
          </span>
        </div>

        {/* Maturity framework cross-references */}
        {signals && signals.length > 0 && (
          <div className="mt-5">
            <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)] mb-3">
              Maturity framework references
            </div>
            <div className="flex flex-col gap-2">
              {signals.map((signal, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[10px] p-3">
                  <span className="flex-none font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.04em] text-[var(--color-primary)] pt-px min-w-[120px]">
                    {signal.framework}
                    <span className="text-[var(--color-text-dim)] font-normal ml-1">
                      {signal.levelName}
                    </span>
                  </span>
                  <span className="text-[11.5px] leading-[1.5] text-[#494949]">
                    {signal.keyIndicator}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
