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
    narrative: 'Grounded knowledge, memory and data products',
    layers: [3, 6, 7],
  },
  {
    label: 'Agentic mesh',
    shortLabel: 'Mesh',
    color: '#636366',
    narrative: 'Orchestration, tools and execution fabric',
    layers: [4, 5, 10],
  },
  {
    label: 'Enterprise governance',
    shortLabel: 'Govern',
    color: '#A0A0A6',
    narrative: 'Security, observability and operating control',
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
  'Execution fabric',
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

const TRANSFORMATION_STAGES = [
  { label: 'Do a task', threshold: 0 },
  { label: 'Do my job', threshold: 30 },
  { label: 'Provide a service', threshold: 55 },
  { label: 'Run the enterprise', threshold: 75 },
];

const INTELLIGENT_ENTERPRISE_LAYERS = [
  {
    label: 'Enterprise Context Graph',
    sub: 'Business rules, workflows and domain context',
    group: 'Intelligent OS',
    layers: [3, 6, 7],
  },
  {
    label: 'Foundational Services',
    sub: 'Gateway, MCP, controls and operational telemetry',
    group: 'Intelligent OS',
    layers: [1, 5, 8, 9],
  },
  {
    label: 'AI & ML Capabilities',
    sub: 'Reasoning, retrieval and domain task intelligence',
    group: 'Intelligent OS',
    layers: [2, 3],
  },
  {
    label: 'Business Studio',
    sub: 'Design, orchestration and lifecycle governance',
    group: 'Agents & App',
    layers: [0, 4, 10],
  },
  {
    label: 'Solutions',
    sub: 'Industry and cross-industry agents at scale',
    group: 'Solutions',
    layers: [0, 4, 5],
  },
];

const VALUE_PRINCIPLES = [
  'Sovereignty',
  'Accelerated value',
  'Interoperability',
  'Hybrid intelligence',
  'Industry ready',
];

const DARK_FACTORY_STEPS = [
  {
    label: 'Define the slice',
    detail: 'Pick one product or repo family and a small backlog with explicit acceptance criteria.',
  },
  {
    label: 'Ground the graph',
    detail: 'Ingest Jira, specs, code, APIs and CI logs so the factory has traceable context.',
  },
  {
    label: 'Configure workflows',
    detail: 'Set triggers, queues, retries and line routing for planning, build and test.',
  },
  {
    label: 'Run and scale',
    detail: 'Start in PR-only mode, measure pass rate and rework, then add lines once gates hold.',
  },
];

const DARK_FACTORY_CAPABILITIES = [
  {
    title: 'Enterprise Context Graph',
    detail: 'Codified knowledge, standards, ADRs and security constraints as grounding context.',
  },
  {
    title: 'Structured Backlog',
    detail: 'Machine-readable stories, dependencies and definition of done for autonomous pickup.',
  },
  {
    title: 'Agent Orchestration Platform',
    detail: 'Decompose work, route tasks and manage parallel assembly lines end-to-end.',
  },
  {
    title: 'DevOps Connectors',
    detail: 'Git, PR, build, test and release hooks wired into the factory line.',
  },
  {
    title: 'Human-in-the-Loop Governance',
    detail: 'Approval checkpoints for code review, security sign-off and defect triage.',
  },
  {
    title: 'Observability & Metrics',
    detail: 'Throughput, defect escape, cycle time and cost-per-unit for calibration.',
  },
];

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

function averageForLayers(maturityLevels: number[], layerIndexes: number[]) {
  return layerIndexes.reduce((sum, layerIndex) => sum + (maturityLevels[layerIndex] ?? 0), 0) / layerIndexes.length;
}

function transformationStageIndex(readinessPct: number) {
  return TRANSFORMATION_STAGES.reduce((currentIndex, stage, index) => (
    readinessPct >= stage.threshold ? index : currentIndex
  ), 0);
}

export function MaturitySunburst({ maturityLevels, selectedIndex, onSelectLayer }: MaturitySunburstProps) {
  const idPrefix = useId().replace(/:/g, '');
  const readiness = calculateReadiness(maturityLevels);
  const { segments, domainArcs } = buildGeometry(maturityLevels);
  const overallScore = maturityLevels.reduce((sum, level) => sum + level, 0) / maturityLevels.length;
  const selectedLayer = LAYERS[selectedIndex];
  const selectedLevel = maturityLevels[selectedIndex] ?? 0;
  const currentStageIndex = transformationStageIndex(readiness.pct);

  return (
    <section className="overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] shadow-[0_18px_44px_rgba(20,20,20,0.06)]">
      <div className="relative flex flex-col gap-3 border-b border-[var(--color-border-light)] bg-[var(--color-card)] px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
        <span className="absolute left-0 top-0 h-full w-[3px] bg-[var(--color-primary)]" />
        <div>
          <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.12em] uppercase text-[var(--color-primary)]">
            Intelligent OS
          </div>
          <h3 className="mt-1 font-[family-name:var(--font-heading)] text-[22px] font-semibold leading-tight text-[var(--color-text-primary)]">
            Intelligent Enterprise capability maturity
          </h3>
          <p className="mt-1 max-w-[620px] text-[12px] leading-[1.45] text-[var(--color-text-secondary)]">
            Context, control plane, agentic mesh and solutions aligned to an intelligent enterprise operating model.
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

      <div className="border-b border-[var(--color-border-light)] bg-[var(--color-paper)] px-3 py-3 sm:px-5">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {INTELLIGENT_ENTERPRISE_LAYERS.map((layer) => {
            const avgScore = averageForLayers(maturityLevels, layer.layers);
            return (
              <div key={layer.label} className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">
                      {layer.group}
                    </div>
                    <div className="mt-1 font-[family-name:var(--font-heading)] text-[12px] font-semibold leading-tight text-[var(--color-text-primary)]">
                      {layer.label}
                    </div>
                  </div>
                  <div className="font-[family-name:var(--font-heading)] text-[20px] font-semibold leading-none text-[var(--color-primary)]">
                    {avgScore.toFixed(1)}
                  </div>
                </div>
                <p className="mt-2 text-[10.5px] leading-[1.4] text-[var(--color-text-secondary)]">
                  {layer.sub}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_1.1fr]">
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] p-3">
            <div className="flex items-center justify-between gap-3">
              {['Intelligent OS', 'Agents & App', 'Solutions'].map((label, index) => (
                <div key={label} className="flex flex-1 flex-col items-center">
                  <div className={`relative h-[46px] w-[54px] ${index === 0 ? 'text-[var(--color-primary)]' : 'text-[var(--color-ink)]'}`}>
                    <span className="absolute left-[8px] top-[24px] h-[14px] w-[36px] rounded-[4px] border border-current bg-[var(--color-card)]" />
                    <span className="absolute left-[6px] top-[17px] h-[14px] w-[36px] rounded-[4px] border border-current bg-[var(--color-card)]" />
                    <span className="absolute left-[4px] top-[10px] h-[14px] w-[36px] rounded-[4px] border border-current bg-[var(--color-card)]" />
                    {index === 0 && <span className="absolute left-[6px] top-[38px] h-[3px] w-[38px] bg-[var(--color-primary)]" />}
                  </div>
                  <div className={`mt-1 rounded-full border px-3 py-[5px] text-center font-[family-name:var(--font-heading)] text-[11px] font-semibold ${
                    index === 0
                      ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                      : 'border-[var(--color-ink)] text-[var(--color-ink)]'
                  }`}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-label)]">
              <span>Modular foundation</span>
              <span>Agentic mesh</span>
              <span>Industry outcomes</span>
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] p-3">
            <div className="flex items-center justify-between">
              <div className="font-[family-name:var(--font-mono)] text-[8.5px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">
                Agentic transformation
              </div>
              <div className="text-[11px] text-[var(--color-text-secondary)]">
                {TRANSFORMATION_STAGES[currentStageIndex].label}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-4 items-end gap-2">
              {TRANSFORMATION_STAGES.map((stage, index) => {
                const isActive = index <= currentStageIndex;
                const height = 26 + index * 16;

                return (
                  <div key={stage.label} className="flex min-w-0 flex-col items-stretch gap-1.5">
                    <div
                      className={`flex items-end justify-center rounded-t-[2px] px-1 pb-2 text-center font-[family-name:var(--font-heading)] text-[10.5px] font-medium leading-tight text-white ${
                        isActive ? 'bg-[var(--color-primary)]' : 'bg-[#4A4A4E]'
                      }`}
                      style={{ height }}
                    >
                      {stage.label}
                    </div>
                    <div className="h-[2px] bg-[var(--color-ink)]" />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-label)]">
              <span>Value</span>
              <span>Complexity to achieve</span>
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
              AGENTIC AI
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
              Capability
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
              Score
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

      <div className="border-t border-[var(--color-border-light)] bg-[#0B0B0C] px-4 py-5 sm:px-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.12em] uppercase text-[var(--color-primary-light)]">
                Dark Factory
              </div>
              <h4 className="mt-1 font-[family-name:var(--font-heading)] text-[18px] font-semibold text-white">
                Parallel assembly lines for autonomous delivery
              </h4>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {VALUE_PRINCIPLES.map((principle) => (
                <span
                  key={principle}
                  className="rounded-full border border-white/15 bg-[var(--color-card)]/5 px-3 py-[5px] font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.1em] text-white/75"
                >
                  {principle}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {DARK_FACTORY_STEPS.map((step, index) => (
              <div key={step.label} className="rounded-[8px] border border-white/10 bg-[var(--color-card)]/5 p-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--color-primary)] bg-[var(--color-primary)] text-[10px] font-bold text-white">
                    {index + 1}
                  </span>
                  <div className="font-[family-name:var(--font-heading)] text-[13px] font-semibold text-white">
                    {step.label}
                  </div>
                </div>
                <p className="mt-2 text-[11.5px] leading-[1.45] text-white/70">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {DARK_FACTORY_CAPABILITIES.map((capability, index) => (
              <div key={capability.title} className="rounded-[8px] border border-white/10 bg-[#111113] p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-[family-name:var(--font-heading)] text-[13px] font-semibold text-white">
                      {capability.title}
                    </div>
                    <p className="mt-1 text-[11px] leading-[1.45] text-white/65">
                      {capability.detail}
                    </p>
                  </div>
                  <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary-light)]">
                    0{index + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
