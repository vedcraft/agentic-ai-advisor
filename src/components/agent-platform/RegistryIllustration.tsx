// SPDX-License-Identifier: Apache-2.0
// Illustrative registry screens with sample data. Not a live registry.
'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type RegistryKind = 'agents' | 'mcp' | 'skills';

type RegistryItem = {
  name: string;
  description: string;
  owner: string;
  status: string;
  meta: string;
  scope: string;
  linked: string[];
  note: string;
};

type RegistryConfig = {
  title: string;
  eyebrow: string;
  description: string;
  columns: [string, string, string];
  metricLabel: string;
  metricValue: string;
  items: RegistryItem[];
  actions: { title: string; description: string; icon: string }[];
};

const registryConfig: Record<RegistryKind, RegistryConfig> = {
  agents: {
    title: 'Agent Registry',
    eyebrow: 'Agent control center',
    description: 'See what is running, who owns it, which tools it can reach, and what needs a governance decision.',
    columns: ['Lifecycle', 'Runtime', 'Monthly cost'],
    metricLabel: 'Agents needing review',
    metricValue: '2',
    items: [
      { name: 'Incident Triage Agent', description: 'Summarizes alerts and proposes incident routing.', owner: 'SRE Team', status: 'Development', meta: 'Cloud runtime', scope: '$35', linked: ['Datadog MCP', 'Runbook Search', 'Incident Policy'], note: 'Tool scope review is pending before evaluation.' },
      { name: 'Code Review Assistant', description: 'Reviews pull requests for maintainability and security signals.', owner: 'Platform Team', status: 'Production', meta: 'CI runner', scope: '$210', linked: ['GitHub MCP', 'Review Skill', 'PII Guardrail'], note: 'Last evaluation passed; human approval remains required for merge.' },
      { name: 'Deploy Assistant', description: 'Prepares release evidence and recommends deployment steps.', owner: 'Platform Team', status: 'Production', meta: 'Cloud runtime', scope: '$95', linked: ['GitHub MCP', 'Release Skill', 'Production Gate'], note: 'Deployment execution requires an approved release identity.' },
      { name: 'Compliance Auditor', description: 'Collects controls evidence for audit review.', owner: 'Risk & Compliance', status: 'Evaluation', meta: 'Cloud runtime', scope: '$90', linked: ['Document MCP', 'Evidence Skill', 'Restricted Policy'], note: 'Restricted data access awaits security sign-off.' },
      { name: 'Docs Writer', description: 'Drafts documentation from approved source repositories.', owner: 'Developer Experience', status: 'Production', meta: 'CI runner', scope: '$60', linked: ['GitHub MCP', 'Docs Skill'], note: 'Draft output is reviewed before publication.' },
    ],
    actions: [
      { title: 'Register an agent', description: 'Capture owner, purpose, identity, runtime, and risk tier.', icon: '+' },
      { title: 'Promote an agent', description: 'Require evaluation and policy evidence at each stage.', icon: '↑' },
      { title: 'Update permissions', description: 'Review the agent’s allowed MCP servers and tools.', icon: '◇' },
      { title: 'Decommission', description: 'Revoke access and retain the audit record.', icon: '×' },
    ],
  },
  mcp: {
    title: 'MCP Registry',
    eyebrow: 'Approved tools and endpoints',
    description: 'Discover servers, review allowed tools, and identify integrations that have not cleared approval.',
    columns: ['Approval', 'Tools', '30-day calls'],
    metricLabel: 'Unapproved servers',
    metricValue: '2',
    items: [
      { name: 'GitHub MCP', description: 'Repository, pull request, and issue operations.', owner: 'Platform Team', status: 'Approved', meta: '8 tools', scope: '1,482', linked: ['Code Review Assistant', 'Deploy Assistant', 'Docs Writer'], note: 'Write tools require separate policy approval.' },
      { name: 'Datadog MCP', description: 'Read-only metrics, logs, and incident context.', owner: 'SRE Team', status: 'Approved', meta: '6 tools', scope: '638', linked: ['Incident Triage Agent', 'Metrics Analysis Skill'], note: 'Restricted to approved telemetry scopes.' },
      { name: 'AWS Operations MCP', description: 'Cloud resource inventory and operational telemetry.', owner: 'Cloud Platform', status: 'Approved', meta: '5 tools', scope: '412', linked: ['Cost Optimizer', 'Cloud Inventory Skill'], note: 'Production mutation tools are not exposed.' },
      { name: 'Document MCP', description: 'Search approved knowledge and evidence collections.', owner: 'Knowledge Team', status: 'Approved', meta: '4 tools', scope: '296', linked: ['Compliance Auditor', 'Evidence Skill'], note: 'Results inherit source document permissions.' },
      { name: 'Notion Read & Write', description: 'Search and edit shared workspace pages.', owner: 'Integration Team', status: 'Not approved', meta: '7 tools', scope: '38', linked: ['No approved agents'], note: 'Write scope and data retention need review.' },
      { name: 'Vendor Research MCP', description: 'External vendor data and market information.', owner: 'Innovation Team', status: 'Under review', meta: '3 tools', scope: '12', linked: ['No approved agents'], note: 'Security review is in progress.' },
    ],
    actions: [
      { title: 'Register a server', description: 'Record endpoint, owner, version, and exposed tools.', icon: '+' },
      { title: 'Review tool scopes', description: 'Approve the specific operations agents may invoke.', icon: '◇' },
      { title: 'Resolve unapproved use', description: 'Investigate discovered servers outside the catalog.', icon: '!' },
      { title: 'Retire a server', description: 'Remove grants and migrate dependent agents.', icon: '×' },
    ],
  },
  skills: {
    title: 'Skills Registry',
    eyebrow: 'Enterprise skills control center',
    description: 'Find reusable skills, their owners, certification status, usage, and the MCP tools they depend on.',
    columns: ['Certification', '30-day runs', 'Version'],
    metricLabel: 'Skills needing review',
    metricValue: '2',
    items: [
      { name: 'Review pull request', description: 'Applies the enterprise review checklist to a PR.', owner: 'Platform Team', status: 'Certified', meta: '869 runs', scope: 'v2.3', linked: ['GitHub MCP: read PR', 'GitHub MCP: read diff'], note: 'Requires human review of findings before merge.' },
      { name: 'Triage incident', description: 'Collects telemetry and drafts an incident summary.', owner: 'SRE Team', status: 'Certified', meta: '523 runs', scope: 'v1.8', linked: ['Datadog MCP: logs', 'Datadog MCP: metrics'], note: 'No production change authority is included.' },
      { name: 'Audit security', description: 'Checks evidence against approved security controls.', owner: 'Security Team', status: 'Certified', meta: '318 runs', scope: 'v1.4', linked: ['Document MCP: search', 'Evidence policy'], note: 'Evidence stays within its source permissions.' },
      { name: 'Prepare release', description: 'Builds release notes, test evidence, and a deployment plan.', owner: 'Platform Team', status: 'Review due', meta: '204 runs', scope: 'v2.0', linked: ['GitHub MCP: commits', 'Production Gate'], note: 'Re-certification is due after a workflow change.' },
      { name: 'Update documentation', description: 'Drafts documentation changes from code and decisions.', owner: 'Developer Experience', status: 'Certified', meta: '82 runs', scope: 'v1.6', linked: ['GitHub MCP: files', 'Document MCP: search'], note: 'Drafts require editorial approval.' },
      { name: 'Cloud cost analysis', description: 'Identifies material cost changes and proposed actions.', owner: 'Cloud Platform', status: 'Pending', meta: '28 runs', scope: 'v0.9', linked: ['AWS Operations MCP: inventory'], note: 'Owner approval and evaluation are pending.' },
    ],
    actions: [
      { title: 'Publish a skill', description: 'Submit a versioned skill and its tool mapping.', icon: '+' },
      { title: 'Run certification', description: 'Test instruction quality, permissions, and outputs.', icon: '✓' },
      { title: 'Approve promotion', description: 'Record owner sign-off before wider use.', icon: '↑' },
      { title: 'Deprecate a skill', description: 'Notify dependent agents and preserve history.', icon: '×' },
    ],
  },
};

const registryTabs: { kind: RegistryKind | 'prompts'; label: string; number: string }[] = [
  { kind: 'agents', label: 'Agents', number: '01' },
  { kind: 'mcp', label: 'MCP servers', number: '02' },
  { kind: 'skills', label: 'Skills', number: '03' },
  { kind: 'prompts', label: 'Prompts', number: '04' },
];

export function RegistryTabs({ kind }: { kind: RegistryKind | 'prompts' }) {
  return <nav aria-label="Registry views" className="mt-7 flex gap-3 overflow-x-auto sm:gap-6">
    {registryTabs.map((tab) => <Link key={tab.kind} href={`/agent-platform/registry/${tab.kind}`} aria-current={tab.kind === kind ? 'page' : undefined} className={cn('whitespace-nowrap border-b-2 px-1 pb-3 text-[12px] font-semibold transition', tab.kind === kind ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]')}><span className="mr-2 font-[family-name:var(--font-mono)] text-[10px] max-sm:hidden">{tab.number}</span>{tab.label}</Link>)}
  </nav>;
}

function statusTone(status: string) {
  if (status === 'Approved' || status === 'Certified' || status === 'Production') return 'bg-[var(--color-success-bg)] text-[var(--color-success)]';
  if (status === 'Not approved') return 'bg-[var(--color-primary-bg)] text-[var(--color-primary)]';
  if (status === 'Under review' || status === 'Review due' || status === 'Pending') return 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]';
  return 'bg-[#EBEBF8] text-[#4A48A0]';
}

export function RegistryIllustration({ kind }: { kind: RegistryKind }) {
  const config = registryConfig[kind];
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [selectedName, setSelectedName] = useState(config.items[0].name);
  const record = useRef<HTMLDivElement>(null);
  const openRecord = (name: string) => {
    setSelectedName(name);
    // In the stacked layout the record sits below the list, where the change would go unseen.
    if ((record.current?.getBoundingClientRect().top ?? 0) > window.innerHeight * 0.6) record.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const statuses = useMemo(() => [...new Set(config.items.map((item) => item.status))], [config]);
  const items = useMemo(() => config.items.filter((item) => {
    const matchesQuery = `${item.name} ${item.description} ${item.owner}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (status === 'all' || item.status === status);
  }), [config, query, status]);
  const selected = items.find((item) => item.name === selectedName) ?? items[0];

  return (
    <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <header className="border-b border-[var(--color-border)] bg-white px-5 py-4 sm:px-10">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/agent-platform" className="text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">← Platform blueprint</Link>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">{config.eyebrow}</p>
          </div>
          <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">Illustrative concept · sample data</span>
        </div>
      </header>

      <section className="border-b border-[var(--color-border)] bg-white px-5 pb-0 pt-8 sm:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <h1 className="font-[family-name:var(--font-heading)] text-[34px] font-semibold tracking-[-0.04em] sm:text-[42px]">{config.title}</h1>
              <p className="mt-2 max-w-[760px] text-[13px] leading-6 text-[var(--color-text-secondary)]">{config.description}</p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3">
              <span className="block text-[10px] text-[var(--color-text-secondary)]">{config.metricLabel}</span>
              <strong className="mt-1 block font-[family-name:var(--font-heading)] text-[24px] leading-none text-[var(--color-primary)]">{config.metricValue}</strong>
            </div>
          </div>
          <RegistryTabs kind={kind} />
        </div>
      </section>

      <section className="px-5 py-7 sm:px-10">
        <div className="mx-auto grid max-w-[1440px] gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(330px,1fr)]">
          <Card className="min-w-0 gap-0 overflow-hidden border-[var(--color-border)] bg-white py-0 shadow-[0_5px_22px_rgba(20,20,20,0.04)]">
            <CardHeader className="flex-wrap justify-between gap-4 border-b border-[var(--color-border)] px-5 py-5">
              <div>
                <CardTitle className="text-[16px]">{config.title} inventory</CardTitle>
                <p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">Select a row to inspect its governance context.</p>
              </div>
              <span className="rounded-full bg-[var(--color-surface-alt)] px-3 py-1 text-[10px] font-semibold text-[var(--color-text-secondary)]">{config.items.length} sample records</span>
            </CardHeader>
            <CardContent className="px-0">
              <div className="flex flex-wrap gap-2 border-b border-[var(--color-border-light)] px-5 py-4">
                <label className="sr-only" htmlFor="registry-search">Search registry</label>
                <input id="registry-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${kind === 'mcp' ? 'servers' : kind}...`} className="min-w-[200px] flex-1 rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-[11px] text-[var(--color-text-primary)]" />
                <label className="sr-only" htmlFor="registry-status">Filter by status</label>
                <select id="registry-status" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-[11px] text-[var(--color-text-primary)]">
                  <option value="all">All statuses</option>
                  {statuses.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="stacked-table w-full min-w-[640px] border-collapse text-left text-[11px]">
                  <thead className="bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]">
                    <tr><th scope="col" className="px-5 py-3 font-semibold">Name / purpose</th><th scope="col" className="px-3 py-3 font-semibold">Owner</th><th scope="col" className="px-3 py-3 font-semibold">{config.columns[0]}</th><th scope="col" className="px-3 py-3 font-semibold">{config.columns[1]}</th><th scope="col" className="px-5 py-3 text-right font-semibold">{config.columns[2]}</th></tr>
                  </thead>
                  <tbody>
                    {items.map((item) => <tr key={item.name} className={cn('border-t border-[var(--color-border-light)] transition hover:bg-[var(--color-primary-bg)]', selected?.name === item.name && 'bg-[var(--color-primary-bg)]')}>
                      <td data-wide="" className="px-5 py-3"><button type="button" onClick={() => openRecord(item.name)} aria-pressed={selected?.name === item.name} className="max-w-[280px] text-left max-md:w-full max-md:max-w-none"><span className="block font-semibold text-[var(--color-primary)] hover:underline">{item.name}</span><span className="mt-1 block md:truncate text-[10px] text-[var(--color-text-secondary)]">{item.description}</span></button></td>
                      <td data-label="Owner" className="whitespace-nowrap px-3 py-3 text-[var(--color-text-primary)]">{item.owner}</td>
                      <td data-label={config.columns[0]} className="px-3 py-3"><span className={cn('inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold', statusTone(item.status))}>{item.status}</span></td>
                      <td data-label={config.columns[1]} className="whitespace-nowrap px-3 py-3 text-[var(--color-text-secondary)]">{item.meta}</td>
                      <td data-label={config.columns[2]} className="whitespace-nowrap px-5 py-3 text-right font-[family-name:var(--font-mono)] font-semibold">{item.scope}</td>
                    </tr>)}
                  </tbody>
                </table>
                {items.length === 0 && <p className="px-5 py-12 text-center text-[12px] text-[var(--color-text-secondary)]">No sample records match these filters.</p>}
              </div>
              <p className="border-t border-[var(--color-border-light)] px-5 py-3 text-[10px] text-[var(--color-text-dim)]">Showing {items.length} of {config.items.length} illustrative records</p>
            </CardContent>
          </Card>

          <div ref={record} className="scroll-mt-20 space-y-5">
            <Card className="gap-0 border-[var(--color-border)] bg-white py-0 shadow-[0_5px_22px_rgba(20,20,20,0.04)]">
              <CardHeader className="border-b border-[var(--color-border)] px-5 py-5"><CardTitle className="text-[16px]">{selected ? selected.name : 'Record details'}</CardTitle></CardHeader>
              <CardContent className="px-5 py-5">
                {selected ? <>
                  <p className="text-[12px] leading-5 text-[var(--color-text-secondary)]">{selected.description}</p>
                  <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-[var(--color-border-light)] py-4 text-[11px]"><div><dt className="text-[var(--color-text-muted)]">Owning team</dt><dd className="mt-1 font-semibold">{selected.owner}</dd></div><div><dt className="text-[var(--color-text-muted)]">Status</dt><dd className="mt-1 font-semibold">{selected.status}</dd></div></dl>
                  <h2 className="mt-5 text-[11px] font-semibold">{kind === 'agents' ? 'Connected capabilities' : kind === 'mcp' ? 'Dependent agents and skills' : 'Required tools and policies'}</h2>
                  <div className="mt-3 flex flex-wrap gap-2">{selected.linked.map((link) => <span key={link} className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-[10px] text-[var(--color-text-secondary)]">{link}</span>)}</div>
                  <div className="mt-5 rounded-lg border border-[rgba(199,121,0,0.2)] bg-[var(--color-warning-bg)] px-3 py-3"><p className="text-[10px] font-semibold text-[var(--color-warning)]">Governance note</p><p className="mt-1 text-[11px] leading-5 text-[var(--color-text-primary)]">{selected.note}</p></div>
                </> : <p className="text-[12px] text-[var(--color-text-secondary)]">Choose a different search or status to see a record.</p>}
              </CardContent>
            </Card>
            <Card className="gap-0 border-[var(--color-border)] bg-white py-0 shadow-[0_5px_22px_rgba(20,20,20,0.04)]">
              <CardHeader className="border-b border-[var(--color-border)] px-5 py-5"><div><CardTitle className="text-[16px]">Lifecycle playbook</CardTitle><p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">Illustrative governed actions</p></div></CardHeader>
              <CardContent className="divide-y divide-[var(--color-border-light)] px-5">
                {config.actions.map((action) => <div key={action.title} className="flex gap-3 py-3.5"><span className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-[var(--color-primary-bg)] text-[14px] font-semibold text-[var(--color-primary)]" aria-hidden="true">{action.icon}</span><div><p className="text-[11px] font-semibold">{action.title}</p><p className="mt-1 text-[10px] leading-4 text-[var(--color-text-secondary)]">{action.description}</p></div></div>)}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
