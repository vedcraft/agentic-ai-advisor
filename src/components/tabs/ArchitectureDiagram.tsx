// SPDX-License-Identifier: Apache-2.0
// Picker for the 14 architecture layers, with optional decision model advice.
'use client';

import { useEffect, useRef, useState } from 'react';
import { ARCHITECTURE_LAYERS } from '@/data/architecture-layers';
import { useArchitectureStore } from '@/store/architecture-store';
import { useAdvisorStore } from '@/store/advisor-store';
import { ArchitectureBand } from './ArchitectureBand';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';

export function ArchitectureDiagram() {
  const { selections, selectedLayerNum, setSelection, replaceSelection, getSelectionsForLayer } = useArchitectureStore();
  const { orgName, industry, organizationContext, goalsText, constraintText, maturityLevels, useCases, adrChoices, stackChoices, extraFrameworks, recordJevActivity } = useAdvisorStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [advice, setAdvice] = useState<Array<{ layerNum: string; optionId?: string; confidence: number; needsEvidence: boolean }>>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [adviceSource, setAdviceSource] = useState<'maturity' | 'contextual'>('maturity');

  // Scroll to focused layer when selectedLayerNum changes
  useEffect(() => {
    if (selectedLayerNum && containerRef.current) {
      const targetBand = containerRef.current.querySelector(`[data-layer-num="${selectedLayerNum}"]`);
      if (targetBand) {
        targetBand.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [selectedLayerNum]);

  const handleSelectOption = (layerNum: string, optionId: string) => {
    setSelection(layerNum, optionId);
  };

  const refreshArchitecture = async () => {
    setStatus('loading');
    const fallback = ARCHITECTURE_LAYERS.map((layer) => {
      const readiness = Math.min(...layer.maturityRefs.map((ref) => maturityLevels[Number(ref) - 1] ?? 0));
      const option = [...layer.options].sort((a, b) => Math.abs(a.impliedLevel - readiness) - Math.abs(b.impliedLevel - readiness))[0];
      return { layerNum: layer.num, optionId: option?.id, confidence: readiness >= option.impliedLevel ? 0.8 : 0.55, needsEvidence: readiness < option.impliedLevel };
    });
    try {
      const response = await fetch('/api/advisor/reference-architecture', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('typesafe') },
        body: JSON.stringify({ organization: { name: orgName, industry, context: organizationContext }, priorities: goalsText, constraints: constraintText, maturityLevels, useCases, adrChoices, stackChoices, extraFrameworks }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error();
      setAdvice(result.data);
      setAdviceSource('contextual');
      recordJevActivity({ label: 'Reference architecture', detail: 'Contextual options suggested across fourteen architecture layers.', trace: result.trace, call: result.call });
    } catch {
      setAdvice(fallback);
      setAdviceSource('maturity');
    }
    setStatus('idle');
  };

  return (
    <div ref={containerRef} className="overflow-y-auto" data-print-area="architecture-diagram">
      <section className="mx-auto max-w-7xl border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-5 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div><div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Reference architecture</div><h2 className="mt-1 font-[family-name:var(--font-heading)] text-[19px] font-semibold text-[var(--color-text-primary)]">Start from your maturity assessment</h2><p className="mt-1 max-w-3xl text-[12px] leading-[1.45] text-[var(--color-text-secondary)]">Suggestions compare each option&apos;s required maturity with your current capability levels. Review the tradeoffs and evidence before applying a choice.</p></div>
          <button type="button" onClick={() => void refreshArchitecture()} disabled={status === 'loading'} className="shrink-0 rounded-full bg-[var(--color-primary)] px-3.5 py-2 text-[10.5px] font-semibold text-white disabled:cursor-wait disabled:opacity-60">{status === 'loading' ? 'Refreshing…' : advice.length ? 'Refresh architecture' : 'Suggest architecture'}</button>
        </div>
        {status === 'error' && <p className="mt-2 text-[11px] text-[var(--color-warning)]">Contextual guidance is unavailable; the reference catalog remains available to review manually.</p>}
        {advice.length > 0 && <><p className="mt-3 text-[11px] text-[var(--color-text-secondary)]">{adviceSource === 'contextual' ? 'Contextual guidance from the configured decision model.' : 'Maturity-based suggestions; configure a decision model in Settings for contextual guidance.'}</p><div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{advice.map((item) => { const layer = ARCHITECTURE_LAYERS.find((candidate) => candidate.num === item.layerNum); const option = layer?.options.find((candidate) => candidate.id === item.optionId); if (!layer) return null; return <div key={layer.num} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3"><div className="flex justify-between gap-2"><span className="font-mono text-[9px] font-bold text-[var(--color-primary)]">{layer.num} · {Math.round(item.confidence * 100)}%</span>{item.needsEvidence && <span className="text-[9px] text-[var(--color-warning)]">Validate evidence</span>}</div><div className="mt-1 text-[11px] font-semibold text-[var(--color-text-primary)]">{layer.name}</div><p className="mt-1 text-[10px] leading-[1.35] text-[var(--color-text-secondary)]">{option ? option.label : 'Needs a human decision before recommending an option.'}</p>{option && <button type="button" onClick={() => replaceSelection(layer.num, option.id)} className="mt-2 rounded-full border border-[var(--color-primary)] px-2 py-1 text-[9px] font-semibold text-[var(--color-primary)]">Apply recommendation</button>}</div>; })}</div></>}
      </section>
      {/* Empty state message */}
      {selections.length === 0 && (
        <div className="flex items-center justify-center py-12 px-4">
          <div className="text-center max-w-md">
            <div className="text-6xl mb-4">🏗️</div>
            <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">
              Build Your Reference Architecture
            </h3>
            <p className="text-[var(--color-text-secondary)]">
              Select options from the 14 layers below to compose your enterprise architecture.
              Click on any option card to get started.
            </p>
          </div>
        </div>
      )}

      {/* 14 architecture layer bands */}
      <div className="min-h-full">
        {ARCHITECTURE_LAYERS.map((layer) => (
          <ArchitectureBand
            key={layer.num}
            layer={layer}
            selectedOptionIds={getSelectionsForLayer(layer.num)}
            isFocused={selectedLayerNum === layer.num}
            onSelectOption={(optionId) => handleSelectOption(layer.num, optionId)}
          />
        ))}
      </div>
    </div>
  );
}
