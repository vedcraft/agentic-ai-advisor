// SPDX-License-Identifier: Apache-2.0
// Tech stack tab: choose an option for each capability layer.
'use client';

import { OpenDataStackView } from './OpenDataStackView';
import { ContextGraphView } from './ContextGraphView';
import { isOwn, selectedOptions } from '@/services/calculations';
import { FRAMEWORK_LAYER } from '@/services/calculations';
import { useState } from 'react';
import { useAdvisorStore } from '@/store/advisor-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { LAYERS, ENTERPRISE_PLATFORMS, FRAMEWORK_RADAR } from '@/data';
import { SandboxSelector } from './SandboxSelector';
import { MemoryArchitectureBuilder } from './MemoryArchitectureBuilder';
import { EfficiencyFramework } from './EfficiencyFramework';
import type { EnterprisePlatform } from '@/types';

const VENDOR_MAP: Record<string, string> = { azure: 'Azure', aws: 'AWS', gcp: 'GCP' };

function StatusBadge({ status }: { status: string }) {
  const config = {
    GA: { text: 'text-[var(--color-success)]', bg: 'bg-[var(--color-success-bg)]', border: 'border-[rgba(31,138,91,0.3)]' },
    Preview: { text: 'text-[var(--color-warning)]', bg: 'bg-[var(--color-warning-bg)]', border: 'border-[rgba(199,121,0,0.3)]' },
    Gap: { text: 'text-[var(--color-primary)]', bg: 'bg-[var(--color-primary-bg)]', border: 'border-[rgba(var(--color-signal-rgb),0.3)]' },
  }[status] ?? { text: 'text-gray-500', bg: 'bg-gray-100', border: 'border-gray-300' };

  return (
    <span className={`font-[family-name:var(--font-mono)] text-[8.5px] font-bold ${config.text} ${config.bg} border ${config.border} rounded-full px-2 py-[2px]`}>
      {status.toUpperCase()}
    </span>
  );
}

export function StackDetail() {
  const { selectedItemIndex, stackChoices, extraFrameworks, setStackChoice, toggleFramework, setFrameworks } = useAdvisorStore();
  useScreenFields(LAYERS.map((item, index) => {
    const field = { id: `stack${item.num}`, label: `${item.name} solution`, options: item.opts.map((option) => option.name) };
    const position = (name: string) => item.opts.findIndex((option) => option.name === name);
    if (index !== FRAMEWORK_LAYER) return { ...field, value: item.opts[stackChoices[index]]?.name ?? '', set: (name: string) => setStackChoice(index, position(name)) };
    return { ...field, multiple: true, value: selectedOptions(LAYERS, index, stackChoices, extraFrameworks).map((option) => option.name), set: (names: string[]) => setFrameworks(names.map(position)) };
  }));
  const layer = LAYERS[selectedItemIndex];
  if (!layer) return null;

  const currentChoice = stackChoices[selectedItemIndex];
  const multi = selectedItemIndex === FRAMEWORK_LAYER;
  const ChosenCard = multi ? 'button' : 'div';
  const onlyPick = multi && selectedOptions(LAYERS, selectedItemIndex, stackChoices, extraFrameworks).length === 1;
  const vendors = layer.opts.filter((option) => option.category === 'third-party').map((option) => option.vendor);
  const thirdPartyLabel = !vendors.includes('Custom') ? 'Third-party options'
    : layer.opts.filter((option) => option.category === 'third-party').every(isOwn) ? 'Custom options' : 'Third-party & custom options';

  return (
    <div className="p-5 sm:p-[30px_40px_56px] max-w-[900px] mx-auto">
      {/* Top label */}
      <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--color-primary)]">
        Stack selection · Layer {layer.num}
      </div>

      {/* Title */}
      <h2 className="font-[family-name:var(--font-heading)] font-semibold text-[22px] sm:text-[27px] tracking-[-0.015em] text-[var(--color-text-primary)] mt-[9px]">
        {layer.name}
      </h2>

      {/* Subtitle */}
      <p className="text-[13.5px] leading-[1.55] text-[var(--color-text-secondary)] mt-[9px] max-w-[680px]">
        {layer.sub}
      </p>

      {/* Recommendation banner */}
      <div className="flex items-start gap-[11px] bg-[var(--color-primary-bg)] border border-[rgba(var(--color-signal-rgb),0.22)] rounded-xl p-[13px_16px] mt-5">
        <span className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.06em] uppercase text-[var(--color-primary)] flex-none pt-0.5">
          Recommended · {VENDOR_MAP[layer.rec] ?? layer.rec}
        </span>
        <span className="text-xs leading-[1.45] text-[#2A2A2A]">
          {layer.recText}
        </span>
      </div>

      {multi && <p className="text-[11px] text-[var(--color-text-muted)] mt-4">Select all that apply. At least one stays selected.</p>}

      {/* Vendor options */}
      <div className="flex flex-col gap-2.5 mt-[18px]">
        {layer.opts.map((opt, optIdx) => {
          const isChosen = optIdx === currentChoice || (multi && extraFrameworks.includes(optIdx));
          const isThirdParty = opt.category === 'third-party';
          const prevIsThirdParty = optIdx > 0 && layer.opts[optIdx - 1].category === 'third-party';
          const showDivider = isThirdParty && !prevIsThirdParty;

          const vendorBadgeClass = isThirdParty
            ? 'bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]'
            : isChosen
              ? 'text-[var(--color-text-primary)]'
              : 'text-[#7A7A80]';

          return (
            <div key={optIdx} className="contents">
              {showDivider && (
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.1em] uppercase text-[#4338CA]">
                    {thirdPartyLabel}
                  </span>
                  <span className="flex-1 h-px bg-[#C7D2FE]" />
                </div>
              )}
              {isChosen ? (
                <ChosenCard
                  {...(multi && { type: 'button' as const, 'aria-pressed': true, 'aria-disabled': onlyPick, onClick: () => toggleFramework(optIdx) })}
                  className={`${multi && !onlyPick ? 'cursor-pointer hover:bg-[var(--color-surface-alt)]' : ''} w-full text-left flex items-center gap-3.5 border-[1.5px] bg-[var(--color-card)] rounded-[13px] p-[14px_16px] shadow-[0_4px_14px_rgba(var(--color-signal-rgb),0.08)] ${
                    isThirdParty ? 'border-[#4338CA]' : 'border-[var(--color-primary)]'
                  }`}
                >
                  <span className={`flex-none w-20 font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.04em] rounded-full text-center py-0.5 ${vendorBadgeClass}`}>
                    {opt.vendor}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-[family-name:var(--font-heading)] font-semibold text-[13.5px] text-[var(--color-text-primary)] leading-tight">
                      {opt.name}
                    </span>
                    <span className="block text-[11px] text-[var(--color-text-dim)] mt-0.5">
                      {opt.note}
                    </span>
                  </span>
                  <span className="flex-none flex items-center gap-[7px]">
                    {!isOwn(opt) && <StatusBadge status={opt.status} />}
                    <span className={`w-[22px] h-[22px] rounded-full text-white text-xs flex items-center justify-center ${isThirdParty ? 'bg-[#4338CA]' : 'bg-[var(--color-primary)]'}`}>
                      ✓
                    </span>
                  </span>
                </ChosenCard>
              ) : (
                <button
                  type="button"
                  aria-pressed={multi ? false : undefined}
                  onClick={() => (multi ? toggleFramework(optIdx) : setStackChoice(selectedItemIndex, optIdx))}
                  className={`w-full text-left flex items-center gap-3.5 border rounded-[13px] p-[14px_16px] cursor-pointer transition-colors ${
                    isThirdParty
                      ? 'border-[#C7D2FE] bg-[#FAFAFF] hover:border-[#A5B4FC] hover:bg-[#F3F4FF]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border)] hover:bg-[var(--color-surface-alt)]'
                  }`}
                >
                  <span className={`flex-none w-20 font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-[0.04em] rounded-full text-center py-0.5 ${vendorBadgeClass}`}>
                    {opt.vendor}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-[family-name:var(--font-heading)] font-semibold text-[13.5px] text-[#3A3A3E] leading-tight">
                      {opt.name}
                    </span>
                    <span className="block text-[11px] text-[var(--color-text-muted)] mt-0.5">
                      {opt.note}
                    </span>
                  </span>
                  <span className="flex-none flex items-center gap-[7px]">
                    {!isOwn(opt) && <StatusBadge status={opt.status} />}
                    <span className="w-[22px] h-[22px] rounded-full border-[1.5px] border-[#D4D4D8]" />
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Interactive memory architecture builder (this layer only) */}
      {layer.num === '04' && <MemoryArchitectureBuilder />}
      {layer.num === '07' && <ContextGraphView />}
      {layer.num === '08' && <OpenDataStackView />}
      {layer.num === '11' && <SandboxSelector />}

      {/* Portability note */}
      <div className="mt-5 flex items-start gap-[11px] border border-dashed border-[#D9D9D9] rounded-xl p-[13px_16px]">
        <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.08em] uppercase text-[var(--color-primary)] flex-none pt-0.5">
          Portability
        </span>
        <span className="text-[11.5px] leading-[1.45] text-[#494949]">
          {layer.lock}
        </span>
      </div>

      {/* Enterprise AI Efficiency Framework visualization */}
      <EfficiencyFramework />

      {/* Platforms & frameworks reference panel */}
      <PlatformReferencePanel layerNum={layer.num} />
    </div>
  );
}

/* ── Platforms & Frameworks reference panel ── */

const RING_CONFIG: Record<string, { label: string; dot: string; bg: string; border: string; text: string }> = {
  adopt:   { label: 'Adopt',   dot: 'bg-[var(--color-success)]',  bg: 'bg-[var(--color-success-bg)]',  border: 'border-[rgba(31,138,91,0.3)]',  text: 'text-[var(--color-success)]' },
  trial:   { label: 'Trial',   dot: 'bg-[#3B82F6]',               bg: 'bg-[#EFF6FF]',                  border: 'border-[#BFDBFE]',              text: 'text-[#2563EB]' },
  assess:  { label: 'Assess',  dot: 'bg-[var(--color-warning)]',   bg: 'bg-[var(--color-warning-bg)]',  border: 'border-[rgba(199,121,0,0.3)]',  text: 'text-[var(--color-warning)]' },
  caution: { label: 'Caution', dot: 'bg-[var(--color-primary)]',   bg: 'bg-[var(--color-primary-bg)]',  border: 'border-[rgba(var(--color-signal-rgb),0.25)]',  text: 'text-[var(--color-primary)]' },
};

function RingBadge({ ring }: { ring: string }) {
  const c = RING_CONFIG[ring] ?? RING_CONFIG.assess;
  return (
    <span className={`inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[8.5px] font-bold ${c.text} ${c.bg} border ${c.border} rounded-full px-2 py-[2px]`}>
      <span className={`w-[6px] h-[6px] rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

function PlatformCard({ p, expanded, onToggle }: { p: EnterprisePlatform; expanded: boolean; onToggle: () => void }) {
  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[11px] overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full text-left flex items-center gap-3 p-3 cursor-pointer hover:bg-[var(--color-surface-alt)] transition-colors border-0 bg-transparent"
      >
        <span className="flex-1 min-w-0">
          <span className="block font-[family-name:var(--font-heading)] font-semibold text-[13px] text-[var(--color-text-primary)] leading-tight">
            {p.name}
          </span>
          <span className="block text-[10.5px] text-[var(--color-text-dim)] mt-0.5">
            {p.vendor} · {p.languages.join(', ')}
          </span>
        </span>
        <RingBadge ring={p.ring} />
        <span className="flex-none text-[var(--color-text-muted)] text-xs">{expanded ? '▾' : '▸'}</span>
      </button>
      {expanded && (
        <div className="px-3 pb-3 pt-0 border-t border-[var(--color-border-light)]">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2.5 text-[11px]">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">Pricing</span>
              <div className="text-[var(--color-text-secondary)] mt-0.5">{p.pricingDetail}</div>
            </div>
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">Time to production</span>
              <div className="text-[var(--color-text-secondary)] mt-0.5">{p.timeToProduction}</div>
            </div>
            {p.githubStars && (
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">GitHub stars</span>
                <div className="text-[var(--color-text-secondary)] mt-0.5">{p.githubStars}</div>
              </div>
            )}
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.06em] uppercase text-[var(--color-text-label)]">License</span>
              <div className="text-[var(--color-text-secondary)] mt-0.5">{p.openSource ? (p.license ?? 'Open source') : 'Proprietary'}</div>
            </div>
          </div>
          <div className="mt-2.5">
            <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.06em] uppercase text-[var(--color-success)]">Best for</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {p.bestFor.map((b) => (
                <span key={b} className="text-[10px] bg-[var(--color-success-bg)] text-[var(--color-success)] border border-[rgba(31,138,91,0.2)] rounded-full px-2 py-[1px]">
                  {b}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-2.5">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.06em] uppercase text-[var(--color-success)]">Strengths</span>
              <ul className="mt-1 flex flex-col gap-0.5">
                {p.strengths.map((s) => (
                  <li key={s} className="text-[10.5px] leading-[1.4] text-[#494949] pl-2.5 relative before:content-['·'] before:absolute before:left-0 before:text-[var(--color-text-muted)]">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.06em] uppercase text-[var(--color-warning)]">Limitations</span>
              <ul className="mt-1 flex flex-col gap-0.5">
                {p.limitations.map((l) => (
                  <li key={l} className="text-[10.5px] leading-[1.4] text-[#494949] pl-2.5 relative before:content-['·'] before:absolute before:left-0 before:text-[var(--color-text-muted)]">
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PlatformReferencePanel({ layerNum }: { layerNum: string }) {
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter platforms/frameworks that cover this layer
  const relevantPlatforms = ENTERPRISE_PLATFORMS.filter((p) => p.layerCoverage.includes(layerNum));
  const relevantFrameworks = FRAMEWORK_RADAR.filter((p) => p.layerCoverage.includes(layerNum));
  const total = relevantPlatforms.length + relevantFrameworks.length;

  if (total === 0) return null;

  return (
    <div className="mt-5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left flex items-center gap-2 cursor-pointer bg-transparent border-0 p-0 group"
      >
        <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)] group-hover:text-[var(--color-text-secondary)] transition-colors">
          Platforms & frameworks for this layer
        </span>
        <span className="font-[family-name:var(--font-mono)] text-[9px] text-[var(--color-text-muted)]">
          ({total})
        </span>
        <span className="flex-1 h-px bg-[var(--color-border-light)]" />
        <span className="text-[var(--color-text-muted)] text-xs">{open ? '▾' : '▸'}</span>
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-4">
          {relevantPlatforms.length > 0 && (
            <div>
              <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.08em] uppercase text-[var(--color-text-label)] mb-2">
                Enterprise platforms
              </div>
              <div className="flex flex-col gap-2">
                {relevantPlatforms.map((p) => (
                  <PlatformCard
                    key={p.id}
                    p={p}
                    expanded={expandedId === p.id}
                    onToggle={() => setExpandedId(expandedId === p.id ? null : p.id)}
                  />
                ))}
              </div>
            </div>
          )}
          {relevantFrameworks.length > 0 && (
            <div>
              <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.08em] uppercase text-[var(--color-text-label)] mb-2">
                Development frameworks
              </div>
              <div className="flex flex-col gap-2">
                {relevantFrameworks.map((p) => (
                  <PlatformCard
                    key={p.id}
                    p={p}
                    expanded={expandedId === p.id}
                    onToggle={() => setExpandedId(expandedId === p.id ? null : p.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
