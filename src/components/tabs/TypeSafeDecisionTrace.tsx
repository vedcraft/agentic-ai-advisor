// SPDX-License-Identifier: Apache-2.0
// Shows what the decision model was asked, answered and cost.
'use client';

import { useState, type ReactNode } from 'react';
import { DECISION_PROVIDERS, isDecisionModelId } from '@/services/decision-providers';
import type { DecisionTrace as DecisionTraceData } from '@/types';

const percent = (value: number) => `${Math.round(value * 100)}%`;
const whole = new Intl.NumberFormat('en-US');

export function providerLabel(provider: string) {
  if (provider === 'microsoft-decision-1') return 'Microsoft Decision-1';
  if (provider === 'jev') return 'Jev';
  if (provider === 'typesafe') return 'TypeSafe';
  if (isDecisionModelId(provider)) return DECISION_PROVIDERS[provider].label;
  return provider.replace(/[-_]/g, ' ');
}

export function formatCost(value: number | undefined) {
  return value === undefined ? 'Not reported' : `$${value.toFixed(value < 0.01 ? 6 : 4)}`;
}

export function formatLatency(value: number | undefined) {
  return value === undefined ? 'Not captured' : value < 1_000 ? `${value} ms` : `${(value / 1_000).toFixed(2)} s`;
}

export function DecisionTrace({ trace }: { trace: DecisionTraceData }) {
  const [open, setOpen] = useState(false);
  const inputTokens = trace.calls.reduce((total, call) => total + call.usage.inputTokens, 0);
  const outputTokens = trace.calls.reduce((total, call) => total + call.usage.outputTokens, 0);
  const totalCost = trace.calls.reduce<number | undefined>((total, call) => {
    if (call.usage.costUsd === undefined) return total;
    return (total ?? 0) + call.usage.costUsd;
  }, undefined);
  const totalLatency = trace.calls.every((call) => call.usage.latencyMs !== undefined)
    ? trace.calls.reduce((total, call) => total + (call.usage.latencyMs ?? 0), 0)
    : undefined;

  return (
    <section className="mt-4 overflow-hidden rounded-[12px] border border-[#D7D7DB] bg-white">
      <button
        type="button"
        role="switch"
        aria-checked={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
      >
        <span>
          <span className="block font-[family-name:var(--font-heading)] text-[12px] font-semibold text-[var(--color-text-primary)]">
            Decision trace
          </span>
          <span className="mt-0.5 block text-[10.5px] text-[var(--color-text-muted)]">
            Decision-model telemetry, typed intake judgments, and portfolio scoring
          </span>
        </span>
        <span className={`relative h-5 w-9 flex-none rounded-full transition-colors ${open ? 'bg-[var(--color-primary)]' : 'bg-[#C9C9CE]'}`}>
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${open ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
        </span>
      </button>

      {open && (
        <div className="border-t border-[var(--color-border-light)] bg-[#111] p-4 text-white">
          <p className="mb-4 text-[10.5px] leading-[1.5] text-white/60">
            Sanitized trace only. Credentials and request headers are never returned to the browser. Cost is displayed only when reported by the provider; financial calculations remain deterministic.
          </p>
          <div className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            <TraceMetric label="Decision model" value={providerLabel(trace.provider)} />
            <TraceMetric label="Decision calls" value={String(trace.calls.length)} />
            <TraceMetric label="Input tokens" value={whole.format(inputTokens)} />
            <TraceMetric label="Output tokens" value={whole.format(outputTokens)} />
            <TraceMetric label="Reported cost" value={formatCost(totalCost)} detail={formatLatency(totalLatency)} />
          </div>
          <div className="space-y-5">
            {trace.calls.map((call) => (
              <div key={call.stage}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-[family-name:var(--font-mono)] text-[8.5px] uppercase tracking-[0.08em] text-white/55">
                  <span className="font-bold text-[var(--color-primary-light)]">
                    {call.stage === 'reference-ranking' ? 'Call 1 · reference candidates' : 'Call 2 · generated portfolio'}
                  </span>
                  <span>{providerLabel(call.provider ?? trace.provider)} · {call.model}</span>
                  <span>{whole.format(call.usage.inputTokens)} in / {whole.format(call.usage.outputTokens)} out / {whole.format(call.usage.totalTokens ?? call.usage.inputTokens + call.usage.outputTokens)} total tokens</span>
                  <span>{formatLatency(call.usage.latencyMs)}</span>
                  <span>{formatCost(call.usage.costUsd)}</span>
                </div>

                <details className="mt-2.5 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                  <summary className="cursor-pointer font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary-light)]">
                    Inspect request &amp; response
                  </summary>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    <TraceDirection title="Request" subtitle={`${call.candidates.length} candidates supplied for ${call.stage === 'reference-ranking' ? 'reference ranking' : 'portfolio ranking'}`}>
                      <ol className="mt-2 space-y-1.5">
                        {call.candidates.map((candidate, index) => <li key={`${candidate.title}-${index}`} className="flex gap-2 text-[10px] text-white/75"><span className="font-[family-name:var(--font-mono)] text-white/40">{String(index + 1).padStart(2, '0')}</span><span>{candidate.title}</span></li>)}
                      </ol>
                    </TraceDirection>
                    <TraceDirection title="Response" subtitle="Typed objective, constraint signals, and candidate scores">
                      <div className="mt-2 text-[10px] text-white/75"><span className="font-semibold capitalize text-white">{call.intake.primaryObjective}</span> · {percent(call.intake.primaryObjectiveConfidence)} objective confidence</div>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-white/60">{Object.entries(call.intake.constraints).map(([name, value]) => <span key={name}>{name}: {percent(value)}</span>)}</div>
                    </TraceDirection>
                  </div>
                </details>

                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg bg-white/5 p-3">
                    <div className="font-[family-name:var(--font-mono)] text-[8px] uppercase tracking-[0.08em] text-white/45">Primary objective</div>
                    <div className="mt-1 text-[11px] font-semibold capitalize">{call.intake.primaryObjective} · {percent(call.intake.primaryObjectiveConfidence)} confidence</div>
                  </div>
                  <div className="rounded-lg bg-white/5 p-3">
                    <div className="font-[family-name:var(--font-mono)] text-[8px] uppercase tracking-[0.08em] text-white/45">Constraint probabilities</div>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] text-white/75">
                      {Object.entries(call.intake.constraints).map(([name, value]) => (
                        <span key={name}>{name}: {percent(value)}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 overflow-x-auto rounded-lg border border-white/10">
                  <table className="w-full min-w-[720px] border-collapse text-left">
                    <thead className="bg-white/5 font-[family-name:var(--font-mono)] text-[8px] uppercase tracking-[0.06em] text-white/45">
                      <tr>
                        <th className="px-3 py-2">Candidate</th>
                        <th className="px-3 py-2">Priority</th>
                        <th className="px-3 py-2">Constraints</th>
                        <th className="px-3 py-2">Suitability</th>
                        <th className="px-3 py-2">Confidence</th>
                        <th className="px-3 py-2">Composite</th>
                      </tr>
                    </thead>
                    <tbody>
                      {call.candidates.map((candidate, index) => (
                        <tr key={`${candidate.title}-${index}`} className="border-t border-white/10 text-[10px] text-white/75">
                          <td className="px-3 py-2 font-medium text-white">
                            {candidate.title}{candidate.selected && <span className="ml-2 text-[8px] font-bold uppercase text-[var(--color-primary-light)]">Selected</span>}
                          </td>
                          <td className="px-3 py-2">{percent(candidate.priorityAlignment)}</td>
                          <td className="px-3 py-2">{percent(candidate.constraintCompatibility)}</td>
                          <td className="px-3 py-2">{percent(candidate.automationSuitability)}</td>
                          <td className="px-3 py-2">{percent(candidate.confidence)}</td>
                          <td className="px-3 py-2 font-bold text-white">{percent(candidate.compositeScore)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function TraceDirection({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <div className="rounded-lg bg-white/5 p-3"><div className="font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-white/45">{title}</div><p className="mt-1 text-[9.5px] leading-4 text-white/60">{subtitle}</p>{children}</div>;
}

function TraceMetric({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-3">
      <div className="font-[family-name:var(--font-mono)] text-[8px] uppercase tracking-[0.08em] text-white/45">{label}</div>
      <div className="mt-1 truncate text-[11px] font-semibold text-white" title={value}>{value}</div>
      {detail && <div className="mt-0.5 font-[family-name:var(--font-mono)] text-[8px] text-white/45">{detail} total latency</div>}
    </div>
  );
}
