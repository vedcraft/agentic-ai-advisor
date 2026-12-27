// SPDX-License-Identifier: Apache-2.0
// Bubble chart of use cases by business value, speed and feasibility.
'use client';

import { useMemo } from 'react';
import { CartesianGrid, ReferenceArea, Scatter, ScatterChart, XAxis, YAxis } from 'recharts';

import { UseCase, PriorityRating } from '@/types';
import { ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart';

const AXIS_VALUE: Record<PriorityRating, number> = { Low: 1, Medium: 2, High: 3 };
const AXIS_LABEL: Record<number, string> = { 1: 'Low', 2: 'Medium', 3: 'High' };
const BUBBLE_SIZE: Record<PriorityRating, number> = { Low: 140, Medium: 260, High: 420 };

// Deterministic per-point jitter so use cases sharing a Low/Medium/High combo don't fully overlap.
function jitter(seed: number): number {
  const frac = Math.sin(seed * 12.9898) * 43758.5453;
  return (frac - Math.floor(frac) - 0.5) * 0.4;
}

interface MatrixPoint {
  num: string;
  name: string;
  x: number;
  y: number;
  z: number;
  feasibility: PriorityRating;
  speed: PriorityRating;
  businessValue: PriorityRating;
}

const chartConfig = {
  useCase: { label: 'Use case', color: 'var(--color-primary)' },
} satisfies ChartConfig;

function radiusFor(size: number): number {
  return Math.sqrt(size / Math.PI) * 1.15;
}

// Recharts 3.9's default Scatter symbol renders un-positioned when ZAxis drives
// bubble size (emits stray cx/cy attrs on a <path>, which are no-ops there) —
// a custom shape sidesteps it by placing the circle explicitly.
function BubbleShape({ cx, cy, payload }: { cx?: number; cy?: number; payload?: MatrixPoint }) {
  if (cx === undefined || cy === undefined || !payload) return null;
  const r = radiusFor(payload.z);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--color-primary)" fillOpacity={0.16} stroke="var(--color-primary)" strokeWidth={1.5} />
      <text x={cx} y={cy + 3} textAnchor="middle" fontSize={9} fontWeight={700} fill="var(--color-primary)">
        {payload.num}
      </text>
    </g>
  );
}

function MatrixTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: MatrixPoint }> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="border-border/50 bg-background grid gap-1 rounded-lg border px-3 py-2 text-xs shadow-xl">
      <div className="font-medium">
        {d.num} · {d.name}
      </div>
      <div className="text-muted-foreground">
        Feasibility {d.feasibility} · Speed {d.speed} · Value {d.businessValue}
      </div>
    </div>
  );
}

export function PrioritizationMatrix({ useCases }: { useCases: UseCase[] }) {
  const data = useMemo<MatrixPoint[]>(
    () =>
      useCases.map((uc, i) => ({
        num: String(i + 1).padStart(2, '0'),
        name: uc.title,
        x: AXIS_VALUE[uc.feasibility] + jitter(i),
        y: AXIS_VALUE[uc.speed] + jitter(i + 50),
        z: BUBBLE_SIZE[uc.businessValue],
        feasibility: uc.feasibility,
        speed: uc.speed,
        businessValue: uc.businessValue,
      })),
    [useCases]
  );

  return (
    <div>
      <ChartContainer config={chartConfig} className="aspect-auto h-[320px] w-full">
        <ScatterChart margin={{ top: 16, right: 20, bottom: 8, left: 4 }}>
          <CartesianGrid stroke="var(--color-border)" />
          <ReferenceArea x1={2} x2={3.6} y1={2} y2={3.6} fill="var(--color-primary-bg)" fillOpacity={0.7} ifOverflow="extendDomain" />
          <XAxis
            type="number"
            dataKey="x"
            domain={[0.4, 3.6]}
            ticks={[1, 2, 3]}
            tickFormatter={(v) => AXIS_LABEL[Math.round(v)] ?? ''}
            tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
            axisLine={{ stroke: 'var(--color-border)' }}
            tickLine={false}
            label={{ value: 'Feasibility', position: 'insideBottom', offset: -4, fontSize: 9, fill: 'var(--color-text-label)' }}
          />
          <YAxis
            type="number"
            dataKey="y"
            domain={[0.4, 3.6]}
            ticks={[1, 2, 3]}
            tickFormatter={(v) => AXIS_LABEL[Math.round(v)] ?? ''}
            tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
            axisLine={{ stroke: 'var(--color-border)' }}
            tickLine={false}
            label={{ value: 'Speed to value', angle: -90, position: 'insideLeft', fontSize: 9, fill: 'var(--color-text-label)' }}
          />
          <ChartTooltip cursor={false} content={<MatrixTooltip />} />
          <Scatter data={data} shape={(props: unknown) => <BubbleShape {...(props as { cx?: number; cy?: number; payload?: MatrixPoint })} />} />
        </ScatterChart>
      </ChartContainer>

      {/* Business value size legend */}
      <div className="flex items-center gap-5 mt-1 px-1">
        <span className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.08em] uppercase text-[var(--color-text-label)]">
          Business value
        </span>
        {(['Low', 'Medium', 'High'] as PriorityRating[]).map((label) => {
          const r = radiusFor(BUBBLE_SIZE[label]);
          const box = r * 2 + 4;
          return (
            <span key={label} className="flex items-center gap-1.5 text-[10.5px] text-[var(--color-text-dim)]">
              <svg width={box} height={box} className="flex-none">
                <circle cx={box / 2} cy={box / 2} r={r} fill="var(--color-primary)" fillOpacity={0.16} stroke="var(--color-primary)" strokeWidth={1.5} />
              </svg>
              {label}
            </span>
          );
        })}
      </div>

      {/* Number → use case legend */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 mt-3 px-1">
        {useCases.map((uc, i) => (
          <div key={i} className="flex items-baseline gap-1.5 text-[11px] text-[var(--color-text-secondary)] truncate">
            <span className="font-[family-name:var(--font-mono)] font-bold text-[var(--color-primary)] flex-none">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="truncate">{uc.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
