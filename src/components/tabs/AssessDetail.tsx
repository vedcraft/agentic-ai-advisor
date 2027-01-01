// SPDX-License-Identifier: Apache-2.0
// Capability Assessment tab: rate the maturity of each layer.
'use client';

import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ASSESSMENT_DEV_MODE } from '@/services/feature-flags';
import { useSearchParams } from 'next/navigation';
import { flushSync } from 'react-dom';
import { useAdvisorStore } from '@/store/advisor-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { LAYERS, LEVEL_LABELS } from '@/data';
import { MATURITY_CHECKLISTS } from '@/data/maturity-checklist';
import { checklistItems, withAnswer } from '@/services/maturity-checklist';
import { isPageEscape } from '@/lib/escape';
import { ReferenceNote } from '../layout/ReferenceNote';
import { WorkspaceSaveStatus } from '../layout/WorkspacePersistence';
import { MaturityChecklist } from './MaturityChecklist';
import { MaturitySunburst } from './MaturitySunburst';
import { ContextGraphView } from './ContextGraphView';
import { OpenDataStackView } from './OpenDataStackView';

import { createView, mount, showLoading } from '../../../interactive-maturity-model/host.mjs';

function wheelAnswers(checks: Record<string, string[]>, no: Record<string, string[]>) {
  return Object.fromEntries(LAYERS.map(({ num }) => [
    num, MATURITY_CHECKLISTS[num].map((group, level) => group.map((_, index) => {
      const id = `${level + 1}.${index + 1}`;
      return checks[num]?.includes(id) ? true : no[num]?.includes(id) ? false : null;
    })),
  ]));
}

const AssessmentPerformance = dynamic(() => import('./AssessmentPerformance'), { ssr: false });

function AdvancedAssessment({ onUnavailable, wasm, monitor }: { onUnavailable: () => void; wasm: string; monitor: boolean }) {
  const lastUpdate = useRef<number | null>(null);
  const { workspaceId, selectedItemIndex, maturityLevels, maturityChecks, maturityNo, setMaturityLevel, setSelectedItem } = useAdvisorStore();
  const maturityAnswers = useMemo(() => wheelAnswers(maturityChecks, maturityNo), [maturityChecks, maturityNo]);
  const stage = useRef<HTMLDivElement>(null);
  const loading = useRef<ReturnType<typeof showLoading> | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const [render, setRender] = useState<Awaited<ReturnType<typeof createView>>>();
  const update = useRef<ReturnType<typeof mount> | null>(null);

  useEffect(() => {
    const request = new AbortController();
    const ring = stage.current && showLoading(stage.current);
    loading.current = ring;
    fetch(wasm, { signal: request.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Maturity module unavailable');
        return createView(await response.arrayBuffer());
      })
      .then(view => {
        if (!request.signal.aborted) setRender(() => view);
      })
      .catch(() => {
        if (request.signal.aborted) return;
        onUnavailable();
      });
    return () => {
      request.abort();
      ring?.remove();
    };
  }, [onUnavailable, wasm]);

  useEffect(() => {
    if (!render || !host.current) return;
    const element = host.current;
    const syncTheme = () => {
      element.dataset.scheme = document.documentElement.dataset.theme ?? 'light';
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    update.current = mount(element, render, setSelectedItem, (level: number) => {
      setMaturityLevel(useAdvisorStore.getState().selectedItemIndex, level);
    }, (num: string, level: number, statement: number, value: boolean | null) => {
      const state = useAdvisorStore.getState();
      const id = `${level + 1}.${statement + 1}`;
      const yes = withAnswer(state.maturityChecks[num] ?? [], id, value === true);
      const no = withAnswer(state.maturityNo[num] ?? [], id, value === false);
      state.setMaturityChecks(LAYERS.findIndex(layer => layer.num === num), yes.length || no.length ? yes : null, no);
      const next = useAdvisorStore.getState();
      return wheelAnswers(next.maturityChecks, next.maturityNo);
    });
    return () => observer.disconnect();
  }, [render, setSelectedItem, setMaturityLevel, workspaceId]);

  useEffect(() => {
    if (!render) return;
    const frame = requestAnimationFrame(() => {
      try {
        const start = ASSESSMENT_DEV_MODE ? performance.now() : 0;
        update.current?.(maturityLevels, selectedItemIndex, false, maturityAnswers);
        if (ASSESSMENT_DEV_MODE) lastUpdate.current = performance.now() - start;
        loading.current?.finish();
        loading.current = null;
      } catch {
        onUnavailable();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [render, maturityLevels, maturityAnswers, selectedItemIndex, workspaceId, onUnavailable]);

  return (
    <div ref={stage} style={{ position: 'relative', minHeight: 'min(560px, 90vw)' }}>
      {ASSESSMENT_DEV_MODE && monitor && render && (
        <AssessmentPerformance engine={wasm === '/maturity-rust.wasm' ? 'Rust' : 'Blood'} binaryBytes={render.binaryBytes}
          memoryBytes={render.memoryBytes} lastUpdate={lastUpdate} />
      )}
      <div key={workspaceId} ref={host}>
        <div slot="save"><WorkspaceSaveStatus prominent /></div>
      </div>
    </div>
  );
}

function AssessmentSwitch<T extends string>({ label, options, value, onSelect }: {
  label: string;
  options: readonly T[];
  value?: T;
  onSelect: (option: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <span className="text-sm font-semibold text-[var(--color-text-primary)]">{label}</span>
      <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-1">
        {options.map(option => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onSelect(option)}
            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-primary-bg)] aria-pressed:bg-[var(--color-primary)] aria-pressed:text-[var(--color-primary-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function AssessmentView() {
  const params = useSearchParams();
  const rust = ASSESSMENT_DEV_MODE && (params.get('tab') === 'assess-rust' || params.get('engine') === 'rust');
  const [monitor, setMonitor] = useState(ASSESSMENT_DEV_MODE && params.get('perf') === 'true');
  const wasm = rust ? '/maturity-rust.wasm' : '/maturity.wasm';
  const { maturityLevels, selectedItemIndex, setSelectedItem } = useAdvisorStore();
  const [mode, setMode] = useState<'Advanced' | 'Simple' | 'unavailable'>('Advanced');
  const fallback = useCallback(() => setMode('unavailable'), []);
  const advanced = mode === 'Advanced';

  function selectEngine(engine: 'Blood' | 'Rust') {
    const url = new URL(window.location.href);
    const tab = url.searchParams.get('tab');
    url.searchParams.delete('engine');
    if (tab === 'assess' || tab === 'assess-rust') {
      url.searchParams.set('tab', engine === 'Rust' ? 'assess-rust' : 'assess');
    } else if (engine === 'Rust') {
      url.searchParams.set('engine', 'rust');
    }
    // Next updates useSearchParams without reloading the workspace or restarting the journey.
    startTransition(() => {
      if (url.href !== window.location.href) window.history.replaceState(null, '', url.href);
      setMode('Advanced');
    });
  }

  return (
    <div className="mb-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <AssessmentSwitch label="View" options={['Advanced', 'Simple'] as const}
          value={advanced ? 'Advanced' : 'Simple'} onSelect={setMode} />
        {ASSESSMENT_DEV_MODE && (
          <div className="flex flex-wrap items-center gap-3">
            <AssessmentSwitch label="Engine" options={['Blood', 'Rust'] as const}
              value={advanced ? (rust ? 'Rust' : 'Blood') : undefined} onSelect={selectEngine} />
            {advanced && <button type="button" aria-expanded={monitor} onClick={() => setMonitor(open => !open)}
              className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-primary-bg)] aria-expanded:bg-[var(--color-primary-bg)]">
              Performance
            </button>}
          </div>
        )}
        {!advanced && <WorkspaceSaveStatus prominent />}
      </div>
      {mode === 'unavailable' && (
        <p role="status" className="mb-3 text-sm text-[var(--color-text-secondary)]">
          {ASSESSMENT_DEV_MODE
            ? (rust ? 'Rust' : 'Blood') + ' couldn’t load. Showing Simple view. Choose an engine to retry.'
            : 'Advanced view couldn’t load. Showing Simple view. Select Advanced to retry.'}
        </p>
      )}
      {advanced ? (
        <AdvancedAssessment key={wasm} wasm={wasm} monitor={monitor} onUnavailable={fallback} />
      ) : (
        <MaturitySunburst maturityLevels={maturityLevels} selectedIndex={selectedItemIndex} onSelectLayer={setSelectedItem} />
      )}
    </div>
  );
}

const RESPONSIBILITIES = [
  { who: 'You', does: 'Tick what is true today', detail: 'Ratings and answers save automatically. Check the workspace header for confirmation or retry if a save fails.', tone: 'text-[var(--color-primary)]' },
  { who: 'Calculated', does: 'Level, score and readiness', detail: 'Each group is worth one point. Each answer recalculates the rating. To override it, set the level after answering.', tone: 'text-[var(--color-text-label)]' },
  { who: 'AI, only if you ask', does: 'Suggest answers in VC Advisor', detail: 'Describe your setup in the chat at the bottom right. Suggested ticks or levels are applied only after you approve them.', tone: 'text-[var(--color-success)]' },
];

/** Says who sets what on this screen, because the prefilled levels can look like an AI assessment. */
function ResponsibilityGuide({ layerNum, answered }: { layerNum: string; answered: number }) {
  return (
    <details className="group mb-5 rounded-[13px] border border-[var(--color-primary)] bg-[var(--color-card)]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-[13px] px-4 py-2.5 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] sm:px-5 [&::-webkit-details-marker]:hidden">
        <h2 className="font-[family-name:var(--font-heading)] text-[16px] font-semibold leading-tight text-[var(--color-text-primary)]">Complete it yourself</h2>
        <span className="flex flex-none items-center gap-2 text-[12.5px] text-[var(--color-text-secondary)]">
          {answered} of {LAYERS.length} answered
          <span aria-hidden="true" className="text-[var(--color-primary)] transition-transform group-open:rotate-180">⌄</span>
        </span>
      </summary>
      <div className="px-4 pb-4 sm:px-5 sm:pb-5">
      <p className="max-w-[680px] text-[12.5px] leading-[1.55] text-[var(--color-text-secondary)]">
        Answer the checklist for each layer to find its maturity level. Until you do, the level shown is a typical starting value, or one you set or approved earlier. AI never changes it on its own.
      </p>
      <button
        type="button"
        onClick={() => document.getElementById('maturity-rating')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        className="mt-3 rounded-full bg-[var(--color-primary)] px-4 py-2.5 text-[11px] font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-signal-dark)]"
      >
        Open checklist {layerNum} ↓
      </button>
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
      </div>
    </details>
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
  // An answer can resize the assessment view above the checklist, and Safari then moves the page under the
  // reader's finger. The observer first reports after that view redraws but before the screen paints.
  const keepPlace = (change: () => void) => {
    const detail = document.getElementById('layer-detail');
    let scroller = root.current?.parentElement;
    while (scroller && getComputedStyle(scroller).overflowY !== 'auto') scroller = scroller.parentElement;
    const before = detail?.getBoundingClientRect().top;
    change();
    if (!detail || !scroller || before === undefined) return;
    const observer = new ResizeObserver(() => {
      observer.disconnect();
      scroller.scrollBy({ top: detail.getBoundingClientRect().top - before, behavior: 'instant' });
    });
    observer.observe(detail);
  };
  if (!layer) return null;

  const currentLevel = maturityLevels[selectedItemIndex];
  const levelDesc = layer.levelDescriptions?.[currentLevel];

  return (
    <div ref={root} className="[overflow-anchor:none] p-3 sm:p-[30px_40px_56px] max-w-[1120px] mx-auto">
      <ResponsibilityGuide layerNum={layer.num} answered={LAYERS.filter((item) => maturityChecks[item.num]).length} />

      <AssessmentView />

      <div id="layer-detail" className="max-w-[900px] mx-auto scroll-mt-5 max-md:scroll-mt-16">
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
          onCheck={(next) => keepPlace(() => setMaturityChecks(selectedItemIndex, next))}
          onSetLevel={(level) => keepPlace(() => setMaturityLevel(selectedItemIndex, level))}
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

        <ReferenceNote section="maturity" className="mt-5">Levels draw on published maturity frameworks.</ReferenceNote>
      </div>
    </div>
  );
}
