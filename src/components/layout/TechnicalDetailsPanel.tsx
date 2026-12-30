// SPDX-License-Identifier: Apache-2.0
// Optional panel showing integrations and decision model activity.
'use client';

import { useEffect, useState } from 'react';
import { useAdvisorStore } from '@/store/advisor-store';
import { DecisionTrace, formatCost, formatLatency, providerLabel } from '@/components/tabs/TypeSafeDecisionTrace';
import { TECHNICAL_DETAILS_ENABLED } from '@/services/feature-flags';
import { DECISION_PROVIDERS } from '@/services/decision-providers';
import { useModelSettingsStore } from '@/store/model-settings-store';

export function TechnicalDetailsPanel() {
  const visible = useAdvisorStore((state) => state.showTechnicalDetails);
  const activity = useAdvisorStore((state) => state.jevActivity ?? []);
  const decisionTrace = useAdvisorStore((state) => state.decisionTrace);
  const toggleTechnicalDetails = useAdvisorStore((state) => state.toggleTechnicalDetails);
  const sessionSettings = useModelSettingsStore();
  const saved = sessionSettings.savedKeys;
  const sessionConfigured = [
    (sessionSettings.tavilyApiKey || saved.tavily) && 'Tavily',
    (sessionSettings.exaApiKey || saved.exa) && 'Exa',
    (sessionSettings.parallelApiKey || saved.parallel) && 'Parallel',
    (sessionSettings.firecrawlApiKey || saved.firecrawl) && 'Firecrawl',
    (sessionSettings.typesafeApiKey || saved.typesafe) && 'Jev (TypeSafe)',
    (sessionSettings.mem0ApiKey || saved.mem0) && 'Mem0',
    sessionSettings.neonDatabaseUrl && 'Neon Postgres',
    (sessionSettings.decisionApiKey || saved.decision) && (sessionSettings.decisionModel ? DECISION_PROVIDERS[sessionSettings.decisionModel].label : 'Decision model'),
    sessionSettings.graphProvider === 'neo4j' && sessionSettings.neo4jUri && 'Neo4j AuraDB · Enterprise Context Graph',
    sessionSettings.graphProvider === 'falkordb' && (sessionSettings.falkorUrl || saved.graph) && 'FalkorDB · Enterprise Context Graph',
    sessionSettings.graphProvider === 'graphify' && (sessionSettings.graphMcpToken || saved.graph) && 'Graphify Cloud · Enterprise Context Graph (MCP)',
    sessionSettings.observabilityProvider === 'langfuse' && ((sessionSettings.langfusePublicKey && sessionSettings.langfuseSecretKey) || saved.tracing) && 'Langfuse Cloud · AI traces',
    sessionSettings.observabilityProvider === 'braintrust' && (sessionSettings.braintrustApiKey || saved.tracing) && 'Braintrust Cloud · AI traces',
  ].filter(Boolean) as string[];
  const [collapsed, setCollapsed] = useState(false);
  const [configured, setConfigured] = useState<Array<{ id: string; label: string; detail: string }> | null>(null);
  useEffect(() => {
    if (!TECHNICAL_DETAILS_ENABLED || !visible) return;
    let active = true;
    void fetch('/api/advisor/integration-status')
      .then((response) => response.ok ? response.json() as Promise<{ configured: Array<{ id: string; label: string; detail: string }> }> : Promise.reject())
      .then((data) => { if (active) setConfigured(data.configured); })
      .catch(() => { if (active) setConfigured(null); });
    return () => { active = false; };
  }, [visible]);
  if (!TECHNICAL_DETAILS_ENABLED || !visible) return null;
  return (
    <aside className="max-h-[60dvh] flex-none overflow-y-auto border-b border-[#D8D5F0] bg-[#F8F7FF] px-4 py-3 sm:px-[30px]" aria-label="Technical details">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-x-5 gap-y-2">
        <div className="min-w-[180px] flex-1">
          <p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[#6558B5]">Technical details</p>
          <p className="mt-0.5 text-[11px] text-[var(--color-text-secondary)]">Decision-model judgments are advisory; calculations and validation remain deterministic.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setCollapsed((value) => !value)} aria-expanded={!collapsed} aria-controls="technical-details-content" className="rounded-full border border-[#CFC9EF] bg-white px-2.5 py-1 font-[family-name:var(--font-heading)] text-[9px] font-semibold text-[#6558B5] hover:bg-[#EEEAFB]">
            {collapsed ? 'Expand' : 'Collapse'}
          </button>
          <button type="button" onClick={toggleTechnicalDetails} className="text-[9px] font-semibold text-[var(--color-text-muted)] underline decoration-dotted underline-offset-4 hover:text-[var(--color-primary)]">
            Hide
          </button>
        </div>
        {!collapsed && <div id="technical-details-content" className="w-full"><div className="mb-3"><p className="font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-[#6558B5]">Components available in this setup</p><div className="mt-1.5 flex flex-wrap gap-2"><span className="rounded-lg border border-[#D8D5F0] bg-white px-2.5 py-1.5 text-[10px]">Browser storage · local fallback</span>{configured?.map((item) => <span key={item.id} className="rounded-lg border border-[#D8D5F0] bg-white px-2.5 py-1.5 text-[10px]"><strong>{item.label}</strong> · {item.detail} · server</span>)}{sessionConfigured.map((label) => <span key={label} className="rounded-lg border border-[#D8D5F0] bg-white px-2.5 py-1.5 text-[10px]"><strong>{label}</strong> · session</span>)}{configured?.length === 0 && !sessionConfigured.length && <span className="text-[10px] text-[var(--color-text-muted)]">No optional services configured</span>}</div></div>{decisionTrace && <DecisionTrace trace={decisionTrace} />}<div className="mt-2 flex flex-wrap gap-2">{activity.length ? activity.slice().reverse().slice(0, 5).map((item) => <div key={item.id} className="min-w-[220px] rounded-lg border border-[#D8D5F0] bg-white px-2.5 py-1.5"><span className="block text-[10px] font-semibold text-[var(--color-text-primary)]">{item.label}</span><span className="block text-[9px] text-[var(--color-text-muted)]">{item.detail}</span>{item.call && <span className="mt-1 block text-[10px] text-[var(--color-text-secondary)]"><strong>{providerLabel(item.call.provider)} · {item.call.model}</strong> · {item.call.usage.inputTokens.toLocaleString('en-US')} input + {item.call.usage.outputTokens.toLocaleString('en-US')} output tokens · Cost: {formatCost(item.call.usage.costUsd)} · Time: {formatLatency(item.call.usage.latencyMs)}</span>}{item.trace && <details className="mt-2 border-t border-[#E6E3FA] pt-1.5"><summary className="cursor-pointer font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.07em] text-[#6558B5]">View request &amp; response</summary><div className="mt-2 grid gap-2 lg:grid-cols-2"><TraceBlock title="Request" value={item.trace.request} /><TraceBlock title="Response" value={item.trace.response} /></div></details>}</div>) : !decisionTrace && <p className="text-[11px] text-[var(--color-text-muted)]">No decision-model judgments have run in this workspace yet.</p>}</div></div>}
      </div>
    </aside>
  );
}

function TraceBlock({ title, value }: { title: string; value: unknown }) {
  return (
    <section className="rounded-lg border border-[#E6E3FA] bg-white p-3">
      <p className="font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.07em] text-[#6558B5]">{title}</p>
      <VisualValue value={value} />
      <details className="mt-3 border-t border-[#E6E3FA] pt-2">
        <summary className="cursor-pointer font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.07em] text-[var(--color-text-muted)]">Raw JSON</summary>
        <pre className="mt-2 max-h-64 overflow-auto rounded bg-[#181625] p-2 text-[9px] leading-[1.4] text-[#EAE7FF]">{JSON.stringify(value, null, 2)}</pre>
      </details>
    </section>
  );
}

function VisualValue({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value === null || value === undefined) return <p className="mt-2 text-[10px] text-[var(--color-text-muted)]">No data returned</p>;
  if (typeof value !== 'object') return <p className="mt-2 break-words text-[10px] leading-4 text-[var(--color-text-secondary)]">{String(value)}</p>;
  if (Array.isArray(value)) {
    return <div className="mt-2 space-y-1.5">{value.length ? value.map((item, index) => <div key={index} className="rounded bg-[#F8F7FF] px-2 py-1.5"><VisualValue value={item} depth={depth + 1} /></div>) : <p className="text-[10px] text-[var(--color-text-muted)]">No items</p>}</div>;
  }

  const entries = Object.entries(value as Record<string, unknown>);
  return (
    <dl className={`mt-2 grid gap-2 ${depth === 0 ? 'sm:grid-cols-2' : ''}`}>
      {entries.map(([key, entry]) => (
        <div key={key} className="min-w-0 rounded bg-[#F8F7FF] px-2 py-1.5">
          <dt className="font-[family-name:var(--font-mono)] text-[7.5px] font-bold uppercase tracking-[0.06em] text-[var(--color-text-label)]">{formatLabel(key)}</dt>
          <dd className="mt-0.5 text-[10px] leading-4 text-[var(--color-text-secondary)]">
            {typeof entry === 'object' && entry !== null ? <VisualValue value={entry} depth={depth + 1} /> : formatScalar(entry)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function formatLabel(key: string) {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');
}

function formatScalar(value: unknown) {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}
