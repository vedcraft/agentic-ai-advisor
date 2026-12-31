// SPDX-License-Identifier: Apache-2.0
// SVG architecture diagram derived from ADR, stack and layer choices, with export.
'use client';

import { useMemo, useRef, useState } from 'react';
import { ARCHITECTURE_LAYERS, ARCHITECTURE_PLANES } from '@/data/architecture-layers';
import { svgToPng, toDrawio, toExcalidraw } from '@/services/architecture-export';
import { useArchitectureStore } from '@/store/architecture-store';
import { useAdvisorStore } from '@/store/advisor-store';
import { ADRS, LAYERS } from '@/data';
import { selectedOptions } from '@/services/calculations';

export function GeneratedArchitectureDiagram() {
  const { selections } = useArchitectureStore();
  const { adrChoices, stackChoices, extraFrameworks } = useAdvisorStore();
  // Keep the decision-backed visual present by default. It is the primary
  // feedback for architecture choices, not a secondary optional preview.
  const [visible, setVisible] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const exportPng = async () => {
    const svg = sectionRef.current?.querySelector<SVGSVGElement>('svg[role="img"]');
    if (svg) download(await svgToPng(svg), 'reference-architecture.png', 'image/png');
  };
  const selectedByLayer = useMemo(() => new Map(ARCHITECTURE_LAYERS.map((layer) => {
    const explicitChoices = selections
      .filter((selection) => selection.layerNum === layer.num)
      .map((selection) => layer.options.find((option) => option.id === selection.optionId)?.label)
      .filter((label): label is string => Boolean(label));

    if (explicitChoices.length) return [layer.num, explicitChoices] as const;

    const mappedStackChoice = layer.maturityRefs
      .map((reference) => {
        const index = LAYERS.findIndex((stackLayer) => stackLayer.num === reference);
        return index < 0 ? [] : selectedOptions(LAYERS, index, stackChoices, extraFrameworks).map((option) => option.name);
      })
      .find((names) => names.length) ?? [];
    const adrOptions = layer.adrRefs.map((num) => {
      const index = ADRS.findIndex((adr) => adr.num === num);
      return ADRS[index]?.options[adrChoices[index]]?.name;
    });

    return [layer.num, [...mappedStackChoice, ...adrOptions].filter((label): label is string => Boolean(label))] as const;
  })), [adrChoices, selections, stackChoices, extraFrameworks]);
  const completed = selectedByLayer.values().toArray().filter((options) => options.length > 0).length;

  return (
    <section ref={sectionRef} className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)] px-5 py-6 sm:px-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div><h2 className="mt-1 font-[family-name:var(--font-heading)] text-[20px] font-semibold text-[var(--color-text-primary)]">Target architecture diagram</h2><p className="mt-1 max-w-[720px] text-[12px] leading-[1.45] text-[var(--color-text-secondary)]">Shows your stack and ADR selections across 14 layers. An option selected directly on a layer takes precedence.</p></div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {visible && <button type="button" onClick={() => void exportPng()} className="rounded-full border border-[var(--color-primary)] px-3.5 py-2 font-[family-name:var(--font-heading)] text-[10.5px] font-semibold text-[var(--color-primary)]">Export PNG</button>}
            <button type="button" onClick={() => download(toDrawio(selectedByLayer), 'reference-architecture.drawio', 'application/xml')} className="rounded-full border border-[var(--color-primary)] px-3.5 py-2 font-[family-name:var(--font-heading)] text-[10.5px] font-semibold text-[var(--color-primary)]">Export draw.io</button>
            <button type="button" onClick={() => download(toExcalidraw(selectedByLayer), 'reference-architecture.excalidraw', 'application/json')} className="rounded-full border border-[var(--color-primary)] px-3.5 py-2 font-[family-name:var(--font-heading)] text-[10.5px] font-semibold text-[var(--color-primary)]">Export Excalidraw</button>
            <button type="button" onClick={() => setVisible((current) => !current)} className="rounded-full bg-[var(--color-primary)] px-3.5 py-2 font-[family-name:var(--font-heading)] text-[10.5px] font-semibold text-white">{visible ? 'Hide diagram' : completed === ARCHITECTURE_LAYERS.length ? 'Show diagram' : `Preview diagram · ${completed}/${ARCHITECTURE_LAYERS.length}`}</button>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full bg-[var(--color-primary)] transition-[width]" style={{ width: `${(completed / ARCHITECTURE_LAYERS.length) * 100}%` }} /></div>
        {visible && <ArchitectureFlow selectedByLayer={selectedByLayer} complete={completed === ARCHITECTURE_LAYERS.length} />}
      </div>
    </section>
  );
}

function ArchitectureFlow({ selectedByLayer, complete }: { selectedByLayer: Map<string, string[]>; complete: boolean }) {
  return <>
  {/* The drawing is illegible at phone width, so phones get the same planes and layers as a list. It stays mounted for PNG export. */}
  <ol aria-label="Target architecture: selected options by plane and layer" className="mt-4 space-y-3 md:hidden">
    {ARCHITECTURE_PLANES.map((plane) => <li key={plane.title} className="overflow-hidden rounded-xl border bg-[var(--color-card)]" style={{ borderColor: plane.color }}>
      <div className="px-4 py-2.5 text-white" style={{ backgroundColor: plane.color }}>
        <div className="font-[family-name:var(--font-heading)] text-[15px] font-semibold">{plane.num}. {plane.label.join(' ')}</div>
        <div className="text-[12px] opacity-90">{plane.subtitle}</div>
      </div>
      <ul className="divide-y divide-[var(--color-border)]">
        {plane.layers.map((num) => {
          const options = selectedByLayer.get(num) ?? [];
          return <li key={num} className="px-4 py-3">
            <div className="text-[14px] font-semibold text-[var(--color-text-primary)]"><span className="mr-2 font-[family-name:var(--font-mono)] text-[11px] text-[var(--color-text-muted)]">{num}</span>{ARCHITECTURE_LAYERS.find((layer) => layer.num === num)?.name}</div>
            <div className="mt-1 text-[13px] leading-snug text-[var(--color-text-secondary)]">{options.length ? options.join(' + ') : 'Decision not selected'}</div>
          </li>;
        })}
      </ul>
    </li>)}
  </ol>
  <div className="mt-5 overflow-x-auto max-md:hidden rounded-[14px] border border-[#2C2C32] bg-[#07070A] p-3 shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
    <svg viewBox="0 0 1200 850" role="img" aria-label="Target architecture diagram: selected options by plane and layer" className="min-w-[960px] w-full">
      <defs>
        <marker id="architecture-flow-arrow" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L0,9 L8,4.5 z" fill="var(--color-primary)" /></marker>
      </defs>
      <rect width="1200" height="850" rx="12" fill="#07070A" />
      <text x="600" y="38" textAnchor="middle" fontSize="25" fontWeight="700" fill="#F5F5F7">Agentic AI target architecture</text>
      <text x="600" y="61" textAnchor="middle" fontSize="13" fill="#A9A9B2">Selected options by architecture plane and layer</text>

      {ARCHITECTURE_PLANES.map((plane, planeIndex) => {
        const y = 87 + planeIndex * 116;
        const cardsX = 220;
        const cardGap = 10;
        const cardWidth = (945 - (plane.layers.length - 1) * cardGap) / plane.layers.length;
        return <g key={plane.title}>
          <rect x="30" y={y} width="1140" height="96" rx="10" fill="#15151A" stroke={plane.color} strokeWidth="2" />
          <rect x="30" y={y} width="180" height="96" rx="10" fill={plane.color} />
          <text x="50" y={y + 41} fontSize="26" fontWeight="700" fill="#FFFFFF">{plane.num}.</text>
          <text x="88" y={y + 34} fontSize="15" fontWeight="700" fill="#FFFFFF"><tspan x="88" dy="0">{plane.label[0]}</tspan><tspan x="88" dy="17">{plane.label[1]}</tspan></text>
          <text x="50" y={y + 79} fontSize="9.5" fill="#FFFFFF" opacity="0.86">{truncate(plane.subtitle, 29)}</text>
          {plane.layers.map((layerNum, index) => {
            const layer = ARCHITECTURE_LAYERS.find((candidate) => candidate.num === layerNum)!;
            const selected = selectedByLayer.get(layerNum) ?? [];
            const x = cardsX + index * (cardWidth + cardGap);
            const chars = Math.floor((cardWidth - 24) / 5.4);
            return <g key={layerNum}>
              {index > 0 && <path d={`M${x - 9},${y + 48} L${x - 2},${y + 48}`} stroke={plane.color} strokeWidth="2" markerEnd="url(#architecture-flow-arrow)" />}
              <rect x={x} y={y + 10} width={cardWidth} height="76" rx="8" fill={selected.length ? '#FFFFFF' : '#202026'} stroke={selected.length ? plane.color : '#45454F'} strokeWidth={selected.length ? '1.5' : '1'} />
              <text x={x + 12} y={y + 27} fontSize="9" fontWeight="700" fill={plane.color}>LAYER {layer.num}</text>
              <text x={x + 12} y={y + 43} fontSize="11" fontWeight="700" fill={selected.length ? '#15151A' : '#F5F5F7'}>{truncate(layer.name, 28)}</text>
              <text x={x + 12} y={y + 59} fontSize="9.5" fill={selected.length ? '#5D5D66' : '#B8B8C0'}>{truncate(selected[0] ?? 'Decision not selected', chars)}</text>
              <text x={x + 12} y={y + 74} fontSize="9.5" fill="#5D5D66">{truncate(selected.slice(1).join(' + '), chars)}</text>
              <circle cx={x + cardWidth - 15} cy={y + 27} r="5" fill={selected.length ? plane.color : '#686873'} />
            </g>;
          })}
          {planeIndex < ARCHITECTURE_PLANES.length - 1 && <path d={`M600,${y + 97} L600,${y + 110}`} stroke={plane.color} strokeWidth="2" markerEnd="url(#architecture-flow-arrow)" />}
        </g>;
      })}

      <path d="M1150,660 L1150,734 Q1150,758 1126,758 L87,758 Q55,758 55,726 L55,670" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" markerEnd="url(#architecture-flow-arrow)" />
      <rect x="430" y="739" width="340" height="38" rx="19" fill="var(--color-primary)" />
      <text x="600" y="764" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">Decision coverage</text>
      <text x="600" y="805" textAnchor="middle" fontSize="11" fill="#A9A9B2">{complete ? 'Every layer has a selected option.' : 'Some layers have no selected option yet.'}</text>
    </svg>
  </div>
  </>;
}

function download(content: BlobPart, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function truncate(value: string, maxLength: number) { return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value; }
