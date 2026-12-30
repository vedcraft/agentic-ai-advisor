// SPDX-License-Identifier: Apache-2.0
// Capability Assessment tab: rate the maturity of each layer.
'use client';

import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useAdvisorStore } from '@/store/advisor-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { LAYERS, LEVEL_LABELS } from '@/data';
import { checklistItems, withAnswer } from '@/services/maturity-checklist';
import { isPageEscape } from '@/lib/escape';
import { MaturityChecklist } from './MaturityChecklist';
import { MaturitySunburst } from './MaturitySunburst';
import { ContextGraphView } from './ContextGraphView';
import { OpenDataStackView } from './OpenDataStackView';

const RESPONSIBILITIES = [
  { who: 'You', does: 'Tick what is true today', detail: 'Each of the 11 layers has a short checklist. Tick only what your organization already has in place.', tone: 'text-[var(--color-primary)]' },
  { who: 'Calculated', does: 'Level, score and readiness', detail: 'Your ticks set each level by a fixed rule. The score and readiness follow from the levels. No AI is involved.', tone: 'text-[var(--color-text-label)]' },
  { who: 'AI, only if you ask', does: 'Suggest answers in VC Advisor', detail: 'Describe your setup in the chat at the bottom right. Suggested ticks or levels are applied only after you approve them.', tone: 'text-[var(--color-success)]' },
];

/** Says who sets what on this screen, because the prefilled levels can look like an AI assessment. */
function ResponsibilityGuide({ layerNum, answered }: { layerNum: string; answered: number }) {
  return (
    <section aria-labelledby="assess-guide" className="mb-5 rounded-[13px] border border-[var(--color-primary)] bg-[var(--color-card)] p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="assess-guide" className="font-[family-name:var(--font-heading)] text-[17px] font-semibold leading-tight text-[var(--color-text-primary)]">
            You complete this step yourself
          </h2>
          <p className="mt-1.5 max-w-[680px] text-[12.5px] leading-[1.55] text-[var(--color-text-secondary)]">
            Answer the checklist for each layer to find its maturity level. Until you do, the level shown is a typical starting value, or one you set or approved earlier. AI never changes it on its own.
          </p>
          <p className="mt-1.5 text-[12.5px] font-semibold text-[var(--color-text-primary)]">{answered} of {LAYERS.length} checklists answered</p>
        </div>
        <button
          type="button"
          onClick={() => document.getElementById('maturity-rating')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className="flex-none self-start rounded-full bg-[var(--color-primary)] px-4 py-2.5 text-[11px] font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-signal-dark)]"
        >
          Open checklist {layerNum} ↓
        </button>
      </div>
      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {RESPONSIBILITIES.map((item) => (
          <div key={item.who} className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
            <dt className={`font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.08em] ${item.tone}`}>{item.who}</dt>
            <dd className="mt-1.5 text-[12px] leading-[1.5] text-[var(--color-text-secondary)]">
              <span className="block font-semibold text-[var(--color-text-primary)]">{item.does}</span>
              {item.detail}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[11.5px] leading-[1.5] text-[var(--color-text-secondary)]">
        The levels are used later: in the readiness figures, the architecture gap comparison, and the AI suggestions for the reference architecture.
      </p>
    </section>
  );
}

export function AssessDetail() {
  const { selectedItemIndex, maturityLevels, maturityChecks, setMaturityLevel, setMaturityChecks, setSelectedItem } = useAdvisorStore();
  const layer = LAYERS[selectedItemIndex];
  const items = layer ? checklistItems(layer.num) : [];
  useScreenFields([
    ...LAYERS.map((layer, index) => ({ id: `maturity${layer.num}`, label: `${layer.name} maturity`, value: LEVEL_LABELS[maturityLevels[index]], options: LEVEL_LABELS, set: (label: string) => setMaturityLevel(index, LEVEL_LABELS.indexOf(label)) })),
    // Only the open layer's checklist, to keep the assistant's context short. One field per statement, so a
    // proposal changes only the answers it names. Answers are read when applied: one approval can change several.
    ...items.map((item) => ({
      id: `checklist${layer.num}.${item.id}`, label: `${layer.name} checklist, sets the maturity level: ${item.text}`,
      value: maturityChecks[layer.num]?.includes(item.id) ? 'True' : 'False', options: ['True', 'False'],
      set: (answer: string) => setMaturityChecks(selectedItemIndex, withAnswer(useAdvisorStore.getState().maturityChecks[layer.num] ?? [], item.id, answer === 'True')),
    })),
  ]);
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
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
      <ResponsibilityGuide layerNum={layer.num} answered={LAYERS.filter((item) => maturityChecks[item.num]).length} />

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
        <h2 ref={title} tabIndex={-1} className="font-[family-name:var(--font-heading)] font-semibold text-[22px] sm:text-[27px] tracking-[-0.015em] text-[var(--color-text-primary)] mt-[9px]">
          {layer.name}
        </h2>

        {/* Subtitle */}
        <p className="text-[13.5px] leading-[1.55] text-[var(--color-text-secondary)] mt-[9px] max-w-[680px]">
          {layer.sub}
        </p>

        <MaturityChecklist
          key={layer.num}
          layerNum={layer.num}
          level={currentLevel}
          levelDescription={levelDesc}
          checked={maturityChecks[layer.num]}
          onCheck={(next) => setMaturityChecks(selectedItemIndex, next)}
          onSetLevel={(level) => setMaturityLevel(selectedItemIndex, level)}
          nextLayer={LAYERS[selectedItemIndex + 1]?.name}
          onNext={() => {
            // The button is replaced with the next layer's, so keyboard focus moves to the new title.
            flushSync(() => setSelectedItem(selectedItemIndex + 1));
            title.current?.focus({ preventScroll: true });
            document.getElementById('layer-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />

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
