// SPDX-License-Identifier: Apache-2.0
// Sunburst chart of maturity across the capability domains.
'use client';

import { useId } from 'react';

import { LAYERS, LEVEL_LABELS } from '@/data';
import { calculateReadiness } from '@/services/calculations';

interface DomainDef {
  label: string;
  shortLabel: string;
  color: string;
  narrative: string;
  layers: number[];
}

const DOMAINS: DomainDef[] = [
  {
    label: 'AI control plane',
    shortLabel: 'Control',
    color: 'var(--color-signal)',
    narrative: 'Entry, model routing and reasoning controls',
    layers: [0, 1, 2],
  },
  {
    label: 'Enterprise context',
    shortLabel: 'Context',
    color: 'var(--color-ink)',
    narrative: 'Retrieval, memory, context graph and data platform',
    layers: [3, 6, 7],
  },
  {
    label: 'Agent runtime',
    shortLabel: 'Runtime',
    color: '#636366',
    narrative: 'Orchestration, tools and execution environment',
    layers: [4, 5, 10],
  },
  {
    label: 'Governance',
    shortLabel: 'Govern',
    color: '#A0A0A6',
    narrative: 'Security, observability and evaluation',
    layers: [8, 9],
  },
];

const SHORT_LAYER_LABELS = [
  'Entry',
  'Gateway',
  'Reasoning',
  'Retrieval + memory',
  'Orchestration',
  'Tools',
  'Context graph',
  'Data platform',
  'Security',
  'Observability',
  'Execution',
];

const SIZE = 660;
const CX = SIZE / 2;
const CY = SIZE / 2;
const OUTER_R = 306;
const DOMAIN_BAND = 46;
const LABEL_BAND = 40;
const DOMAIN_INNER_R = OUTER_R - DOMAIN_BAND;
const LABEL_OUTER_R = DOMAIN_INNER_R - 5;
const LABEL_INNER_R = LABEL_OUTER_R - LABEL_BAND;
const INNER_R = 118;
const MAX_LEVEL = 4;
const RING_GAP = 2;
const RING_WIDTH = (LABEL_INNER_R - INNER_R) / MAX_LEVEL;
const SEGMENT_GAP = 0.9;
const DOMAIN_GAP = 4.5;

interface MaturitySunburstProps {
  maturityLevels: number[];
  selectedIndex: number;
  onSelectLayer: (index: number) => void;
}

interface Segment {
  layerIndex: number;
  startAngle: number;
  sweepAngle: number;
  domain: DomainDef;
}

interface DomainArc {
  domain: DomainDef;
  startAngle: number;
  endAngle: number;
  avgLevel: number;
}

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  sweepDeg: number,
): string {
  const endDeg = startDeg + sweepDeg;
  const largeArc = sweepDeg > 180 ? 1 : 0;
  const innerStart = polar(cx, cy, innerR, startDeg);
  const innerEnd = polar(cx, cy, innerR, endDeg);
  const outerStart = polar(cx, cy, outerR, startDeg);
  const outerEnd = polar(cx, cy, outerR, endDeg);

  return [
    `M ${outerStart.x.toFixed(3)} ${outerStart.y.toFixed(3)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(3)} ${outerEnd.y.toFixed(3)}`,
    `L ${innerEnd.x.toFixed(3)} ${innerEnd.y.toFixed(3)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x.toFixed(3)} ${innerStart.y.toFixed(3)}`,
    'Z',
  ].join(' ');
}

function normalizeAngle(angle: number) {
  return ((angle % 360) + 360) % 360;
}

function buildGeometry(maturityLevels: number[]) {
  const totalLayers = DOMAINS.reduce((sum, domain) => sum + domain.layers.length, 0);
  const totalSegmentGaps = DOMAINS.reduce((sum, domain) => sum + Math.max(0, domain.layers.length - 1), 0) * SEGMENT_GAP;
  const availableAngle = 360 - totalSegmentGaps - DOMAIN_GAP * DOMAINS.length;
  const segmentSweep = availableAngle / totalLayers;

  const segments: Segment[] = [];
  const domainArcs: DomainArc[] = [];
  let angle = -90;

  DOMAINS.forEach((domain) => {
    const domainStart = angle;

    domain.layers.forEach((layerIndex, indexInDomain) => {
      segments.push({
        layerIndex,
        startAngle: angle,
        sweepAngle: segmentSweep,
        domain,
      });
      angle += segmentSweep;
      if (indexInDomain < domain.layers.length - 1) angle += SEGMENT_GAP;
    });

    const domainEnd = angle;
    const avgLevel = domain.layers.reduce((sum, layerIndex) => sum + (maturityLevels[layerIndex] ?? 0), 0) / domain.layers.length;
    domainArcs.push({
      domain,
      startAngle: domainStart,
      endAngle: domainEnd,
      avgLevel,
    });
    angle += DOMAIN_GAP;
  });

  return { segments, domainArcs };
}

function levelColor(level: number) {
  if (level >= 3) return 'var(--color-success)';
  if (level === 2) return 'var(--color-warning)';
  if (level === 1) return 'var(--color-primary)';
  return 'var(--color-text-muted)';
}

export function MaturitySunburst({ maturityLevels, selectedIndex, onSelectLayer }: MaturitySunburstProps) {
  const idPrefix = useId().replace(/:/g, '');
  const readiness = calculateReadiness(maturityLevels);
  const { segments, domainArcs } = buildGeometry(maturityLevels);
  const overallScore = maturityLevels.reduce((sum, level) => sum + level, 0) / maturityLevels.length;
  const selectedLayer = LAYERS[selectedIndex];
  const selectedLevel = maturityLevels[selectedIndex] ?? 0;

  return (
    <section className="overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] shadow-[0_18px_44px_rgba(20,20,20,0.06)]">
      <div className="relative flex flex-col gap-3 border-b border-[var(--color-border-light)] bg-[var(--color-card)] px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
        <div>
          <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.12em] uppercase text-[var(--color-primary)]">
            Baseline architecture
          </div>
          <h3 className="mt-1 font-[family-name:var(--font-heading)] text-[22px] font-semibold leading-tight text-[var(--color-text-primary)]">
            Capability Maturity Assessment (Current State)
          </h3>
          <p className="mt-1 max-w-[620px] text-[12px] leading-[1.45] text-[var(--color-text-secondary)]">
            Current maturity of 11 capability layers, scored 0 to 4. Select a layer to rate it.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-none sm:items-center">
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2">
            <div className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
              Score
            </div>
            <div className="font-[family-name:var(--font-heading)] text-[22px] font-semibold leading-none text-[var(--color-primary)]">
              {overallScore.toFixed(2)}
            </div>
          </div>
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2">
            <div className="font-[family-name:var(--font-mono)] text-[8px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
              Readiness
            </div>
            <div className="font-[family-name:var(--font-heading)] text-[22px] font-semibold leading-none text-[var(--color-text-primary)]">
              {readiness.pct}%
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 p-3 sm:p-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            role="img"
            aria-label={`Agentic AI maturity wheel. Overall score ${overallScore.toFixed(2)} out of ${MAX_LEVEL}.`}
            className="mx-auto block aspect-square w-full max-w-[650px]"
          >
            <defs>
              {domainArcs.map((arc, index) => {
                const midR = DOMAIN_INNER_R + DOMAIN_BAND / 2 + 1;
                const midAngle = (arc.startAngle + arc.endAngle) / 2;
                const shouldFlip = normalizeAngle(midAngle) > 0 && normalizeAngle(midAngle) < 180;
                const start = shouldFlip ? arc.endAngle : arc.startAngle;
                const end = shouldFlip ? arc.startAngle : arc.endAngle;
                const startPoint = polar(CX, CY, midR, start);
                const endPoint = polar(CX, CY, midR, end);
                const sweep = shouldFlip ? 0 : 1;

                return (
                  <path
                    key={`domain-text-path-${arc.domain.label}`}
                    id={`${idPrefix}-domain-${index}`}
                    d={`M ${startPoint.x.toFixed(3)} ${startPoint.y.toFixed(3)} A ${midR} ${midR} 0 0 ${sweep} ${endPoint.x.toFixed(3)} ${endPoint.y.toFixed(3)}`}
                    fill="none"
                  />
                );
              })}
            </defs>

            <circle cx={CX} cy={CY} r={OUTER_R + 12} fill="var(--color-paper)" />
            <circle cx={CX} cy={CY} r={LABEL_INNER_R - 1} fill="#F7F7F8" />

            {domainArcs.map((arc, index) => (
              <g key={`domain-${arc.domain.label}`}>
                <path
                  d={arcPath(CX, CY, DOMAIN_INNER_R, OUTER_R, arc.startAngle, arc.endAngle - arc.startAngle)}
                  fill={arc.domain.color}
                />
                <text
                  fill="white"
                  fontFamily="var(--font-mono), monospace"
                  fontSize="11"
                  fontWeight="700"
                  letterSpacing="0.08em"
                >
                  <textPath href={`#${idPrefix}-domain-${index}`} startOffset="50%" textAnchor="middle">
                    {arc.domain.shortLabel} {arc.avgLevel.toFixed(2)}
                  </textPath>
                </text>
              </g>
            ))}

            {segments.map((segment) => (
              <path
                key={`label-band-${segment.layerIndex}`}
                d={arcPath(CX, CY, LABEL_INNER_R, LABEL_OUTER_R, segment.startAngle, segment.sweepAngle)}
                fill={segment.layerIndex === selectedIndex ? '#FFFFFF' : '#DCDCE0'}
                stroke="#FFFFFF"
                strokeWidth={1.2}
              />
            ))}

            {segments.map((segment) => (
              <g key={`rings-${segment.layerIndex}`}>
                {Array.from({ length: MAX_LEVEL }).map((_, ringIndex) => {
                  const innerR = INNER_R + ringIndex * RING_WIDTH + RING_GAP / 2;
                  const outerR = INNER_R + (ringIndex + 1) * RING_WIDTH - RING_GAP / 2;
                  const isFilled = ringIndex < (maturityLevels[segment.layerIndex] ?? 0);
                  const isSelected = segment.layerIndex === selectedIndex;

                  return (
                    <path
                      key={`ring-${segment.layerIndex}-${ringIndex}`}
                      d={arcPath(CX, CY, innerR, outerR, segment.startAngle, segment.sweepAngle)}
                      fill={isFilled ? segment.domain.color : '#ECECEF'}
                      opacity={isFilled ? (isSelected ? 0.98 : 0.78) : 1}
                      stroke="#FFFFFF"
                      strokeWidth={0.8}
                    />
                  );
                })}
              </g>
            ))}

            {segments.map((segment) => {
              const midAngle = segment.startAngle + segment.sweepAngle / 2;
              const p = polar(CX, CY, LABEL_INNER_R + LABEL_BAND / 2, midAngle);
              const normalized = normalizeAngle(midAngle);
              const rotation = normalized > 90 && normalized < 270 ? midAngle + 270 : midAngle + 90;
              const isSelected = segment.layerIndex === selectedIndex;

              return (
                <text
                  key={`layer-label-${segment.layerIndex}`}
                  x={p.x}
                  y={p.y}
                  transform={`rotate(${rotation.toFixed(2)} ${p.x.toFixed(3)} ${p.y.toFixed(3)})`}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontFamily="var(--font-mono), monospace"
                  fontSize={isSelected ? '9.4' : '8.6'}
                  fontWeight={isSelected ? '800' : '700'}
                  letterSpacing="0.02em"
                  fill={isSelected ? 'var(--color-primary)' : '#4A4A4E'}
                  className="pointer-events-none select-none"
                >
                  <tspan>{LAYERS[segment.layerIndex].num}</tspan>
                  <tspan dx="4">{SHORT_LAYER_LABELS[segment.layerIndex]}</tspan>
                </text>
              );
            })}

            {segments.map((segment) => (
              <path
                key={`hit-${segment.layerIndex}`}
                d={arcPath(CX, CY, INNER_R, LABEL_OUTER_R, segment.startAngle, segment.sweepAngle)}
                fill="transparent"
                className="cursor-pointer"
                pointerEvents="all"
                onClick={() => onSelectLayer(segment.layerIndex)}
              >
                <title>
                  {LAYERS[segment.layerIndex].num} {LAYERS[segment.layerIndex].name}: {LEVEL_LABELS[maturityLevels[segment.layerIndex] ?? 0]}
                </title>
              </path>
            ))}

            {(() => {
              const selectedSegment = segments.find((segment) => segment.layerIndex === selectedIndex);
              if (!selectedSegment) return null;

              return (
                <path
                  d={arcPath(
                    CX,
                    CY,
                    INNER_R - 4,
                    LABEL_OUTER_R + 4,
                    selectedSegment.startAngle - 0.45,
                    selectedSegment.sweepAngle + 0.9,
                  )}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth={3}
                  className="pointer-events-none"
                />
              );
            })()}

            {Array.from({ length: MAX_LEVEL }).map((_, ringIndex) => {
              const labelR = INNER_R + ringIndex * RING_WIDTH + RING_WIDTH / 2;
              const p = polar(CX, CY, labelR, -91.5);

              return (
                <text
                  key={`ring-index-${ringIndex}`}
                  x={p.x}
                  y={p.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontFamily="var(--font-mono), monospace"
                  fontSize="8"
                  fontWeight="700"
                  fill="#A0A0A6"
                  className="pointer-events-none select-none"
                >
                  {ringIndex + 1}
                </text>
              );
            })}

            <circle cx={CX} cy={CY} r={INNER_R - 7} fill="#FFFFFF" stroke="#E4E4E6" strokeWidth={1.2} />
            <text
              x={CX}
              y={CY - 44}
              textAnchor="middle"
              fontFamily="var(--font-mono), monospace"
              fontSize="10"
              fontWeight="800"
              letterSpacing="0.14em"
              fill="var(--color-primary)"
            >
              MATURITY
            </text>
            <text
              x={CX}
              y={CY - 23}
              textAnchor="middle"
              fontFamily="var(--font-heading), sans-serif"
              fontSize="22"
              fontWeight="600"
              fill="var(--color-text-primary)"
            >
              Average
            </text>
            <text
              x={CX}
              y={CY + 2}
              textAnchor="middle"
              fontFamily="var(--font-heading), sans-serif"
              fontSize="22"
              fontWeight="600"
              fill="var(--color-text-primary)"
            >
              score
            </text>
            <text
              x={CX}
              y={CY + 47}
              textAnchor="middle"
              fontFamily="var(--font-heading), sans-serif"
              fontSize="46"
              fontWeight="800"
              fill="var(--color-primary)"
            >
              {overallScore.toFixed(2)}
            </text>
            <text
              x={CX}
              y={CY + 72}
              textAnchor="middle"
              fontFamily="var(--font-mono), monospace"
              fontSize="10"
              fontWeight="700"
              letterSpacing="0.08em"
              fill="var(--color-text-label)"
            >
              OF {MAX_LEVEL}.00
            </text>
          </svg>
        </div>

        <aside className="flex flex-col gap-3">
          <div className="rounded-[8px] bg-[var(--color-ink)] p-4 text-white">
            <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.1em] uppercase text-[var(--color-primary-light)]">
              Selected layer
            </div>
            <div className="mt-2 font-[family-name:var(--font-heading)] text-[18px] font-semibold leading-tight">
              {selectedLayer.num} {selectedLayer.name}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-[family-name:var(--font-heading)] text-[34px] font-bold leading-none text-white">
                {selectedLevel}
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.08em] text-white/55">
                {LEVEL_LABELS[selectedLevel]} / {MAX_LEVEL}
              </span>
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
            <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
              Domain scores
            </div>
            <div className="mt-3 flex flex-col gap-2.5">
              {domainArcs.map((arc) => (
                <div key={arc.domain.label}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="h-[9px] w-[9px] flex-none rounded-[2px]" style={{ backgroundColor: arc.domain.color }} />
                      <span className="truncate text-[11px] font-medium text-[var(--color-text-primary)]">
                        {arc.domain.label}
                      </span>
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-text-primary)]">
                      {arc.avgLevel.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-[5px] overflow-hidden rounded-full bg-[var(--color-card)]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.min(100, (arc.avgLevel / MAX_LEVEL) * 100)}%`, backgroundColor: arc.domain.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] p-3.5">
            <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
              Level key
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2">
              {LEVEL_LABELS.map((label, index) => (
                <div key={label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[11px] text-[var(--color-text-secondary)]">
                    <span className="h-[8px] w-[8px] rounded-full" style={{ backgroundColor: levelColor(index) }} />
                    {label}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold text-[var(--color-text-muted)]">
                    {index}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

    </section>
  );
}
