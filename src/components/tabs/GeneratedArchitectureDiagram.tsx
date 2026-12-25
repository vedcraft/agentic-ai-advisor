'use client';

import { useMemo, useState } from 'react';
import { ARCHITECTURE_LAYERS } from '@/data/architecture-layers';
import { useArchitectureStore } from '@/store/architecture-store';
import { useAdvisorStore } from '@/store/advisor-store';
import { ADRS, LAYERS } from '@/data';

const PLANES = [
  { num: '1', title: 'Intent & Governance', label: ['Intent &', 'Governance'], subtitle: 'Guardrails, policy and trust by design', layers: ['06', '11'], color: 'var(--color-primary)' },
  { num: '2', title: 'Enterprise Factory Control Plane', label: ['Factory Control', 'Plane'], subtitle: 'Model routing, intelligence and observability', layers: ['10', '07', '14'], color: 'var(--color-success)' },
  { num: '3', title: 'Agent & Deterministic Service Mesh', label: ['Agent & Service', 'Mesh'], subtitle: 'Coordinate agents, services and actions', layers: ['08', '09', '12'], color: '#6b60bd' },
  { num: '4', title: 'Context & Memory Plane', label: ['Context &', 'Memory Plane'], subtitle: 'Enterprise knowledge, identity and durable context', layers: ['01', '02', '03', '04', '05'], color: '#1686a7' },
  { num: '5', title: 'Delivery & Experience Plane', label: ['Delivery &', 'Experiences'], subtitle: 'Headless client experiences and outcome feedback', layers: ['13'], color: 'var(--color-warning)' },
] as const;

export function GeneratedArchitectureDiagram() {
  const { selections } = useArchitectureStore();
  const { adrChoices, stackChoices } = useAdvisorStore();
  // Keep the decision-backed visual present by default. It is the primary
  // feedback for architecture choices, not a secondary optional preview.
  const [visible, setVisible] = useState(true);
  const selectedByLayer = useMemo(() => new Map(ARCHITECTURE_LAYERS.map((layer) => {
    const explicitChoices = selections
      .filter((selection) => selection.layerNum === layer.num)
      .map((selection) => layer.options.find((option) => option.id === selection.optionId)?.label)
      .filter((label): label is string => Boolean(label));

    if (explicitChoices.length) return [layer.num, explicitChoices] as const;

    const mappedStackChoice = layer.maturityRefs
      .map((reference) => {
        const index = LAYERS.findIndex((stackLayer) => stackLayer.num === reference);
        return index < 0 ? undefined : LAYERS[index].opts[stackChoices[index]]?.name;
      })
      .find(Boolean);
    const mappedAdrChoice = ADRS
      .find((adr) => adr.layerRefs.some((reference) => layer.maturityRefs.includes(reference)));
    const adrOption = mappedAdrChoice ? mappedAdrChoice.options[adrChoices[ADRS.indexOf(mappedAdrChoice)]]?.name : undefined;

    return [layer.num, [mappedStackChoice, adrOption].filter((label): label is string => Boolean(label))] as const;
  })), [adrChoices, selections, stackChoices]);
  const completed = selectedByLayer.values().toArray().filter((options) => options.length > 0).length;

  return (
    <section className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)] px-5 py-6 sm:px-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Decision-backed visual</div><h2 className="mt-1 font-[family-name:var(--font-heading)] text-[20px] font-semibold text-[var(--color-text-primary)]">Generated reference architecture</h2><p className="mt-1 max-w-[720px] text-[12px] leading-[1.45] text-[var(--color-text-secondary)]">Maps your tech-stack and ADR choices into all 14 architecture layers. A direct reference-architecture choice overrides the mapped decision.</p></div>
          <button type="button" onClick={() => setVisible((current) => !current)} className="shrink-0 rounded-full bg-[var(--color-primary)] px-3.5 py-2 font-[family-name:var(--font-heading)] text-[10.5px] font-semibold text-white">{visible ? 'Hide diagram' : completed === ARCHITECTURE_LAYERS.length ? 'Generate final diagram' : `Preview diagram · ${completed}/${ARCHITECTURE_LAYERS.length}`}</button>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full bg-[var(--color-primary)] transition-[width]" style={{ width: `${(completed / ARCHITECTURE_LAYERS.length) * 100}%` }} /></div>
        {visible && <ArchitectureFlow selectedByLayer={selectedByLayer} complete={completed === ARCHITECTURE_LAYERS.length} />}
      </div>
    </section>
  );
}

function ArchitectureFlow({ selectedByLayer, complete }: { selectedByLayer: Map<string, string[]>; complete: boolean }) {
  return <div className="mt-5 overflow-x-auto rounded-[14px] border border-[#2C2C32] bg-[#07070A] p-3 shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
    <svg viewBox="0 0 1200 850" role="img" aria-label="Generated reference architecture shown as connected governance, control, agent mesh, context and delivery planes with a closed feedback loop" className="min-w-[960px] w-full">
      <defs>
        <marker id="architecture-flow-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L0,9 L8,4.5 z" fill="var(--color-primary)" /></marker>
      </defs>
      <rect width="1200" height="850" rx="12" fill="#07070A" />
      <text x="600" y="38" textAnchor="middle" fontSize="25" fontWeight="700" fill="#F5F5F7">Decision-backed Enterprise Reference Architecture</text>
      <text x="600" y="61" textAnchor="middle" fontSize="13" fill="#A9A9B2">From trusted context to governed AI outcomes — designed for continuous learning.</text>

      {PLANES.map((plane, planeIndex) => {
        const y = 87 + planeIndex * 116;
        const cardsX = 195;
        const cardGap = 10;
        const cardWidth = (970 - (plane.layers.length - 1) * cardGap) / plane.layers.length;
        return <g key={plane.title}>
          <rect x="30" y={y} width="1140" height="96" rx="10" fill="#15151A" stroke={plane.color} strokeWidth="2" />
          <rect x="30" y={y} width="155" height="96" rx="10" fill={plane.color} />
          <text x="50" y={y + 41} fontSize="26" fontWeight="700" fill="#FFFFFF">{plane.num}.</text>
          <text x="88" y={y + 34} fontSize="15" fontWeight="700" fill="#FFFFFF"><tspan x="88" dy="0">{plane.label[0]}</tspan><tspan x="88" dy="17">{plane.label[1]}</tspan></text>
          <text x="50" y={y + 79} fontSize="9.5" fill="#FFFFFF" opacity="0.86">{truncate(plane.subtitle, 26)}</text>
          {plane.layers.map((layerNum, index) => {
            const layer = ARCHITECTURE_LAYERS.find((candidate) => candidate.num === layerNum)!;
            const selected = selectedByLayer.get(layerNum) ?? [];
            const x = cardsX + index * (cardWidth + cardGap);
            return <g key={layerNum}>
              {index > 0 && <path d={`M${x - 9},${y + 48} L${x - 2},${y + 48}`} stroke={plane.color} strokeWidth="2" markerEnd="url(#architecture-flow-arrow)" />}
              <rect x={x} y={y + 10} width={cardWidth} height="76" rx="8" fill={selected.length ? '#FFFFFF' : '#202026'} stroke={selected.length ? plane.color : '#45454F'} strokeWidth={selected.length ? '1.5' : '1'} />
              <text x={x + 12} y={y + 30} fontSize="9" fontWeight="700" fill={plane.color}>LAYER {layer.num}</text>
              <text x={x + 12} y={y + 49} fontSize="11" fontWeight="700" fill={selected.length ? '#15151A' : '#F5F5F7'}>{truncate(layer.name, 25)}</text>
              <text x={x + 12} y={y + 67} fontSize="9.5" fill={selected.length ? '#5D5D66' : '#B8B8C0'}>{truncate(selected.join(' + ') || 'Decision not selected', 31)}</text>
              <circle cx={x + cardWidth - 15} cy={y + 27} r="5" fill={selected.length ? plane.color : '#686873'} />
            </g>;
          })}
          {planeIndex < PLANES.length - 1 && <path d={`M600,${y + 97} L600,${y + 110}`} stroke={plane.color} strokeWidth="2" markerEnd="url(#architecture-flow-arrow)" />}
        </g>;
      })}

      <path d="M1150,660 L1150,734 Q1150,758 1126,758 L87,758 Q55,758 55,726 L55,670" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" markerEnd="url(#architecture-flow-arrow)" />
      <rect x="430" y="739" width="340" height="38" rx="19" fill="var(--color-primary)" />
      <text x="600" y="764" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">Closed decision and feedback loop</text>
      <text x="600" y="805" textAnchor="middle" fontSize="11" fill="#A9A9B2">{complete ? 'All architecture layers now have mapped or direct decisions.' : 'Apply decisions to complete the architecture and strengthen the feedback loop.'}</text>
    </svg>
  </div>;
}

function truncate(value: string, maxLength: number) { return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value; }
