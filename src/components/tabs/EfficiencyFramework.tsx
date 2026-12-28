// SPDX-License-Identifier: Apache-2.0
'use client';

import { useAdvisorStore } from '@/store/advisor-store';
import { LAYERS } from '@/data';
import { isOwn, selectedOptions } from '@/services/calculations';

/**
 * Enterprise AI Efficiency Framework visualization.
 *
 * Maps the 11 capability layers into the enterprise AI efficiency framework:
 *   3 pillars  × 4 tiers  (bottom-up maturity progression)
 *
 * Pillars:
 *   Intelligence Layer — model, gateway, data, execution
 *   Agents & App Layer — orchestration, context/memory, context graph, tools
 *   Solutions Layer    — entry/triggers, security, observability
 *
 * Tiers (bottom → top):
 *   1. Enterprise AI Capabilities — foundational data & infra
 *   2. Foundational Services      — integration, traceability, routing
 *   3. Agentic AI Accelerators    — modular AI/ML in workflows
 *   4. Business-driven Apps       — agentic mesh, end-to-end
 */

// Map each of the 11 layers (by num) into a pillar + tier
interface FrameworkCell {
  layerNum: string;     // matches LAYERS[].num
  pillar: 0 | 1 | 2;   // 0=Intelligence, 1=Agents & App, 2=Solutions
  tier: 0 | 1 | 2 | 3; // 0=bottom (Enterprise AI Capabilities) → 3=top (Business Apps)
}

const CELL_MAP: FrameworkCell[] = [
  // Intelligence Layer
  { layerNum: '08', pillar: 0, tier: 0 }, // Data platform → foundational
  { layerNum: '02', pillar: 0, tier: 1 }, // LLM gateway → foundational services
  { layerNum: '03', pillar: 0, tier: 2 }, // Agent intelligence → accelerators
  { layerNum: '11', pillar: 0, tier: 3 }, // Execution fabric → business apps

  // Agents & App Layer
  { layerNum: '07', pillar: 1, tier: 0 }, // Context graph → foundational
  { layerNum: '04', pillar: 1, tier: 1 }, // Context/retrieval/memory → foundational services
  { layerNum: '05', pillar: 1, tier: 2 }, // Orchestration & framework → accelerators
  { layerNum: '06', pillar: 1, tier: 3 }, // Tools & integration → business apps

  // Solutions Layer
  { layerNum: '09', pillar: 2, tier: 0 }, // Security → foundational
  { layerNum: '10', pillar: 2, tier: 1 }, // Observability → foundational services
  { layerNum: '01', pillar: 2, tier: 2 }, // Entry & triggers → accelerators
  // tier 3 for Solutions is the "custom workflows/agents" callout — no direct layer
];

const PILLAR_LABELS = [
  { title: 'Intelligence Layer', sub: 'Modular & Composable' },
  { title: 'Agents & App Layer', sub: 'Context Graph & Agent Engineering' },
  { title: 'Solutions Layer', sub: 'Industry & Domain-driven' },
];

const TIER_LABELS = [
  { num: '1', title: 'Enterprise AI Capabilities', sub: 'Knowledge graph, business rules, domain context' },
  { num: '2', title: 'Foundational Services', sub: 'Integration, traceability, dynamic LLM routing' },
  { num: '3', title: 'Agentic AI Accelerators', sub: 'Modular AI/ML capabilities in agentic workflows' },
  { num: '4', title: 'Business-driven Agentic AI Apps', sub: 'Agentic mesh — design, develop, orchestrate' },
];

const VENDOR_COLORS: Record<string, string> = {
  'Azure':      'bg-[#0078D4]/10 border-[#0078D4]/30 text-[#0078D4]',
  'AWS':        'bg-[#FF9900]/10 border-[#FF9900]/30 text-[#B06800]',
  'GCP':        'bg-[#4285F4]/10 border-[#4285F4]/30 text-[#2B5EA7]',
  'Cross-cloud':'bg-[#7C3AED]/10 border-[#7C3AED]/30 text-[#6D28D9]',
  'default':    'bg-[#6B7280]/10 border-[#6B7280]/30 text-[#4B5563]',
};

function getVendorClass(vendor: string): string {
  return VENDOR_COLORS[vendor] ?? VENDOR_COLORS['default'];
}

export function EfficiencyFramework() {
  const { stackChoices, extraFrameworks, setSelectedItem } = useAdvisorStore();

  // Build a lookup: layerNum → { layer, chosenOption }
  const layerLookup = new Map(
    LAYERS.map((l, i) => [
      l.num,
      { layer: l, idx: i, opt: l.opts[stackChoices[i]], picks: selectedOptions(LAYERS, i, stackChoices, extraFrameworks) },
    ])
  );

  // Build grid: tiers top-down (reversed for visual), pillars left-right
  const tiers = [...TIER_LABELS].reverse(); // render top tier first

  return (
    <div className="mt-7 mb-2">
      {/* Section header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="inline-block h-[9px] w-[9px] rounded-[2px] bg-[var(--color-primary)]" />
        <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--color-primary)]">
          Enterprise AI Efficiency Framework
        </span>
      </div>

      {/* Framework visualization */}
      <div className="border border-[var(--color-border)] rounded-[16px] bg-[var(--color-card)] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)]">

        {/* Pillar headers */}
        <div className="grid grid-cols-[140px_1fr_1fr_1fr] border-b border-[var(--color-border)]">
          {/* Corner cell */}
          <div className="p-3 bg-[var(--color-ink)] flex items-center">
            <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.1em] uppercase text-white/60">
              Four Key Layers
            </span>
          </div>
          {PILLAR_LABELS.map((p, i) => (
            <div
              key={i}
              className="p-3 bg-[var(--color-ink)] border-l border-white/10 text-center"
            >
              <div className="font-[family-name:var(--font-heading)] font-semibold text-[13px] text-white leading-tight">
                {p.title}
              </div>
              <div className="text-[10px] text-white/50 mt-0.5">
                {p.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Tier rows (top-down) */}
        {tiers.map((tier, rowIdx) => {
          const tierIdx = TIER_LABELS.length - 1 - rowIdx; // actual tier index
          const isLast = rowIdx === tiers.length - 1;

          return (
            <div
              key={tierIdx}
              className={`grid grid-cols-[140px_1fr_1fr_1fr] ${!isLast ? 'border-b border-[var(--color-border-light)]' : ''}`}
            >
              {/* Tier label */}
              <div className="p-3 bg-[#FAFAFA] border-r border-[var(--color-border-light)] flex flex-col justify-center">
                <div className="flex items-center gap-1.5">
                  <span className="font-[family-name:var(--font-heading)] font-bold text-[18px] text-[var(--color-primary)] leading-none">
                    {tier.num}
                  </span>
                  <span className="font-[family-name:var(--font-heading)] font-semibold text-[11px] text-[var(--color-text-primary)] leading-tight">
                    {tier.title}
                  </span>
                </div>
                <div className="text-[9.5px] text-[var(--color-text-dim)] mt-1 leading-[1.35]">
                  {tier.sub}
                </div>
              </div>

              {/* Pillar cells */}
              {[0, 1, 2].map((pillarIdx) => {
                const cell = CELL_MAP.find(
                  (c) => c.pillar === pillarIdx && c.tier === tierIdx
                );

                if (!cell) {
                  // Empty cell — Solutions Layer tier 4 callout
                  return (
                    <div
                      key={pillarIdx}
                      className="p-3 border-l border-[var(--color-border-light)] flex items-center justify-center"
                    >
                      <div className="text-center">
                        <div className="font-[family-name:var(--font-heading)] font-semibold text-[11px] text-[var(--color-text-muted)]">
                          Custom-built Workflows
                        </div>
                        <div className="text-[9.5px] text-[var(--color-text-dim)] mt-0.5">
                          ROI-focused solutions
                        </div>
                      </div>
                    </div>
                  );
                }

                const info = layerLookup.get(cell.layerNum);
                if (!info) return <div key={pillarIdx} className="p-3 border-l border-[var(--color-border-light)]" />;

                const { layer, idx, opt, picks } = info;
                const vendorClass = getVendorClass(
                  ['Azure', 'AWS', 'GCP'].includes(opt?.vendor ?? '')
                    ? opt.vendor
                    : opt?.vendor === 'Cross-cloud' || opt?.category === 'third-party'
                      ? 'Cross-cloud'
                      : 'default'
                );

                return (
                  <button
                    key={pillarIdx}
                    onClick={() => setSelectedItem(idx)}
                    className="p-3 border-l border-[var(--color-border-light)] text-left cursor-pointer bg-transparent border-0 hover:bg-[var(--color-surface-alt)] transition-colors group w-full"
                    title={`Go to Layer ${layer.num}: ${layer.name}`}
                  >
                    {/* Layer name */}
                    <div className="flex items-center gap-1.5">
                      <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold text-[var(--color-text-muted)]">
                        {layer.num}
                      </span>
                      <span className="font-[family-name:var(--font-heading)] font-semibold text-[11.5px] text-[var(--color-text-primary)] leading-tight group-hover:text-[var(--color-primary)] transition-colors">
                        {layer.name}
                      </span>
                    </div>

                    {/* Selected vendor chip */}
                    {opt && (
                      <div className={`inline-flex items-center gap-1 mt-1.5 rounded-full border px-2 py-[2px] ${vendorClass}`}>
                        <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold">
                          {opt.vendor}{picks.length > 1 && ` +${picks.length - 1}`}
                        </span>
                        <span className="text-[9px] opacity-70">
                          {!isOwn(opt) && opt.status}
                        </span>
                      </div>
                    )}

                    {/* Product name */}
                    {opt && (
                      <div className="text-[9.5px] text-[var(--color-text-dim)] mt-1 leading-[1.35] line-clamp-2">
                        {picks.map((pick) => pick.name).join(', ')}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Product attribution */}
      <div className="flex items-center justify-between mt-2.5 px-1">
        <span className="font-[family-name:var(--font-mono)] text-[8.5px] text-[var(--color-text-muted)]">
          Agentic AI Advisor
        </span>
        <span className="font-[family-name:var(--font-mono)] text-[8.5px] text-[var(--color-text-muted)]">
          Click any cell to view layer details
        </span>
      </div>
    </div>
  );
}
