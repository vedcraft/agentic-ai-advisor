// SPDX-License-Identifier: Apache-2.0
// Compares architecture selections with current maturity.
'use client';

import { useMemo, useState } from 'react';
import { useArchitectureStore } from '@/store/architecture-store';
import { useAdvisorStore } from '@/store/advisor-store';
import { calculateGaps } from '@/services/architecture-gap';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';

export function ArchitectureGapPanel() {
  const { selections } = useArchitectureStore();
  const { maturityLevels, goalsText, constraintText, recordJevActivity } = useAdvisorStore();
  const [fit, setFit] = useState<Array<{ layerNum: string; optionId: string; score: number; confidence: number }> | null>(null);
  const [fitStatus, setFitStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  const gaps = useMemo(() => calculateGaps(selections, maturityLevels), [selections, maturityLevels]);

  if (selections.length === 0) {
    return (
      <div className="bg-[var(--color-surface)] border-t border-[var(--color-border)] p-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-4xl mb-3">📊</div>
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">
            Maturity Gap Analysis
          </h3>
          <p className="text-[var(--color-text-secondary)]">
            Select architecture options above to see how they align with your current capability maturity.
          </p>
        </div>
      </div>
    );
  }

  const addressedCount = gaps.filter((g) => g.status === 'addressed').length;
  const neutralCount = gaps.filter((g) => g.status === 'neutral').length;
  const gapCount = gaps.filter((g) => g.status === 'gap').length;
  const evaluateFit = async () => {
    setFitStatus('loading');
    try {
      const response = await fetch('/api/advisor/architecture-fit', { method: 'POST', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('typesafe') }, body: JSON.stringify({ priorities: goalsText, constraints: constraintText, selections }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error();
      setFit(result.data);
      recordJevActivity({ label: 'Architecture business fit', detail: 'Selected options evaluated against priorities and constraints.', trace: result.trace, call: result.call });
      setFitStatus('idle');
    } catch { setFitStatus('error'); }
  };

  // Group gaps by architecture layer
  const gapsByLayer = gaps.reduce((acc, gap) => {
    if (!acc[gap.archLayerNum]) {
      acc[gap.archLayerNum] = {
        archLayerName: gap.archLayerName,
        choiceLabel: gap.choiceLabel,
        gaps: [],
      };
    }
    acc[gap.archLayerNum].gaps.push(gap);
    return acc;
  }, {} as Record<string, { archLayerName: string; choiceLabel: string; gaps: typeof gaps }>);

  return (
    <div className="bg-[var(--color-surface)] border-t border-[var(--color-border)] p-8">
      <div className="max-w-7xl mx-auto">
        <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">
          Capability Maturity Alignment
        </h3>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => void evaluateFit()} disabled={fitStatus === 'loading'} className="rounded-full border border-[var(--color-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--color-primary)] disabled:opacity-50">
            {fitStatus === 'loading' ? 'Evaluating business fit…' : 'Refresh contextual fit'}
          </button>
          {fit && <span className="text-xs text-[var(--color-text-secondary)]">{fit.filter((item) => item.score >= 3 && item.confidence >= 0.5).length} selections strongly support your stated priorities.</span>}
          {fitStatus === 'error' && <span className="text-xs text-[var(--color-warning)]">Business-fit evaluation is unavailable; maturity analysis remains deterministic.</span>}
        </div>

        {/* Summary bar */}
        <div className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] p-4 mb-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[var(--color-success)]"></div>
                <span className="text-sm font-medium text-[var(--color-text-secondary)]">
                  {addressedCount} addressed
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[var(--color-text-muted)]"></div>
                <span className="text-sm font-medium text-[var(--color-text-secondary)]">
                  {neutralCount} neutral
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[var(--color-warning)]"></div>
                <span className="text-sm font-medium text-[var(--color-text-secondary)]">
                  {gapCount} gaps
                </span>
              </div>
            </div>
            <div className="text-sm text-[var(--color-text-secondary)]">
              {selections.length} of 14 layers selected
            </div>
          </div>
        </div>

        {/* Per-layer gap details */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(gapsByLayer).map(([layerNum, { archLayerName, choiceLabel, gaps: layerGaps }]) => {
            const hasGap = layerGaps.some((g) => g.status === 'gap');
            const allAddressed = layerGaps.every((g) => g.status === 'addressed');

            return (
              <div
                key={layerNum}
                className={`bg-[var(--color-card)] rounded-lg border-2 p-4 ${
                  hasGap ? 'border-[var(--color-warning)]' : allAddressed ? 'border-[var(--color-success)]' : 'border-[var(--color-border)]'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-xs font-mono text-[var(--color-text-secondary)]">{layerNum}</div>
                    <div className="font-semibold text-sm text-[var(--color-text-primary)]">{archLayerName}</div>
                  </div>
                  <div className={`text-xs font-bold px-2 py-1 rounded ${
                    hasGap ? 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]' : allAddressed ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]' : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)]'
                  }`}>
                    {hasGap ? 'Gap' : allAddressed ? 'Ready' : 'Near'}
                  </div>
                </div>
                <div className="text-xs text-[var(--color-text-secondary)] mb-3">
                  Selected: <span className="font-medium">{choiceLabel}</span>
                </div>
                <div className="space-y-2">
                  {layerGaps.map((gap) => (
                    <div key={`${gap.archLayerNum}-${gap.maturityLayerNum}-${gap.choiceLabel}`} className="flex items-center justify-between text-xs">
                      <span className="text-[var(--color-text-secondary)]">{gap.maturityLayerName}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--color-text-secondary)]">L{gap.currentLevel} → L{gap.requiredLevel}</span>
                        <div className={`w-2 h-2 rounded-full ${
                          gap.status === 'addressed' ? 'bg-[var(--color-success)]' : gap.status === 'neutral' ? 'bg-[var(--color-text-muted)]' : 'bg-[var(--color-warning)]'
                        }`}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
