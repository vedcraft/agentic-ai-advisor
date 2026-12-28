// SPDX-License-Identifier: Apache-2.0
// Manage, Govern and Protect pillars of agent governance. Static content.
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';

const pillars = [
  {
    number: '01', id: 'manage', name: 'Manage', tagline: 'Know every agent and its identity',
    summary: 'Create a fleet-wide source of truth and give each agent a unique, managed identity before it runs.',
    capabilities: [
      { name: 'Agent Registry', detail: 'An admin-controlled catalog of agents, plugins, skills, MCP servers, A2A agents, models, and endpoints. Record owner, purpose, version, dependencies, approval, and usage.', proof: 'Every production agent has an owner, current specification, approved dependencies, and lifecycle state.' },
      { name: 'Agent Identity', detail: 'Issue a distinct agent identity and broker short-lived credentials. Bind each run to its agent, sponsor, delegated user when present, and allowed resource scope.', proof: 'An operator can attribute any action to one agent and revoke it without disabling a shared account.' },
    ],
  },
  {
    number: '02', id: 'govern-lifecycle', name: 'Govern', tagline: 'Keep authority current through the lifecycle',
    summary: 'Define reusable boundaries once, assign a human sponsor, and automate reviews from creation through retirement.',
    capabilities: [
      { name: 'Blueprints and sponsorship', detail: 'A blueprint defines the security and governance defaults for an agent family. Each deployed identity inherits them and has an accountable person or team.', proof: 'The blueprint, instance, sponsor, risk tier, and permitted tools are linked in the registry.' },
      { name: 'Lifecycle and access', detail: 'Gate creation and promotion, grant just-in-time and time-bound access, review scopes periodically, and revoke identity and grants during decommissioning.', proof: 'Creation, handoff, access review, exception, and retirement decisions are logged.' },
    ],
  },
  {
    number: '03', id: 'protect', name: 'Protect', tagline: 'Enforce and observe every run',
    summary: 'Apply policy on client-to-agent and agent-to-resource paths, isolate execution, and respond to risky behavior.',
    capabilities: [
      { name: 'Agent Gateway', detail: 'An identity-aware enforcement point for agent traffic. Apply sensitive-data protection, prompt and tool attack checks, semantic rules, quotas, and organization-defined policies.', proof: 'Each request has an allow, deny, or escalate decision with policy version and reason.' },
      { name: 'Agent Observability', detail: 'Emit OpenTelemetry-compatible metrics, logs, and distributed traces for model calls, tool invocations, and agent hops, correlated with identity and policy decisions.', proof: 'A run can be traced end to end across gateway, models, MCP tools, and agents.' },
      { name: 'Agent Sandbox', detail: 'Run untrusted or high-impact work in an isolated execution environment with scoped filesystem, process, and network access. Keep execution isolation separate from data and tool authorization.', proof: 'A compromised run cannot reach unapproved data, tools, or external destinations.' },
    ],
  },
];

const identities = [
  { code: 'ID-1', name: 'User identity', detail: 'The human principal who delegates a task and retains accountability for user-scoped actions.', example: 'Employee SSO session' },
  { code: 'ID-2', name: 'On-behalf-of identity', detail: 'A delegated credential used by the agent to reach resources in the user’s scope.', example: 'OAuth delegated token' },
  { code: 'ID-3', name: 'Agent workload identity', detail: 'The agent’s own non-human identity for backend compute, cloud resources, and service-to-service calls.', example: 'SPIFFE ID or cloud workload identity' },
  { code: 'ID-4', name: 'Agent workforce identity', detail: 'An agent-specific account for its own enterprise workspace or SaaS assets when a product requires one.', example: 'Dedicated workspace account' },
];

const lifecycle = [
  { name: 'Create', detail: 'Assign sponsor, risk tier, blueprint, and unique identity.' },
  { name: 'Approve', detail: 'Review data, MCP tools, actions, and time-bound grants.' },
  { name: 'Operate', detail: 'Enforce policy, capture traces, review access and risk signals.' },
  { name: 'Retire', detail: 'Revoke credentials, remove grants, retain audit evidence.' },
];

const googleCapabilities = [
  ['Agent Registry', 'Catalog approved agents, MCP servers, tools, skills, and endpoints.'],
  ['Agent Identity', 'Issue verifiable agent principals and broker credentials for delegated access.'],
  ['Agent Gateway', 'Enforce identity and content policies on agent traffic at runtime.'],
];

const awsPractices = [
  ['BP01', 'Maintain human skills', 'Classify work as human-owned, agent-augmented, or automated; retain expert escalation.'],
  ['BP02', 'Automate proven processes', 'Model agent decisions on documented organizational competencies.'],
  ['BP03', 'Keep living specifications', 'Record purpose, decision logic, dependencies, policies, and changes.'],
  ['BP04', 'Prevent agent sprawl', 'Search before building, review usage, and decommission unused agents.'],
];

const toolkit = [
  ['Agent OS', 'Policy engine and lifecycle governance'],
  ['Agent Control Specification', 'Deterministic, fail-closed policy decisions'],
  ['Agent Mesh', 'Discovery, routing, and trust'],
  ['Agent Runtime', 'Sandboxing and privilege rings'],
  ['Agent SRE', 'Kill switch, SLOs, and resilience testing'],
  ['Agent Compliance', 'Verification, policy linting, integrity checks'],
  ['Agent Marketplace', 'Plugin governance and trust scoring'],
  ['Agent Lightning', 'Training governance and violation penalties'],
  ['Agent Hypervisor', 'Execution audit and command controls'],
];

const sectionLabel = 'font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.13em] text-[var(--color-primary)]';

export function GovernanceDeepDive() {
  return (
    <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <header className="border-b border-[var(--color-border)] bg-white px-5 py-4 sm:px-10">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4">
          <div><Link href="/agent-platform#govern" className="text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">← Platform blueprint</Link><p className={`mt-1 ${sectionLabel}`}>Building block 08 · Governance</p></div>
          <Link href="/agent-platform/registry/agents" className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-[11px] font-semibold hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">Explore agent registry →</Link>
        </div>
      </header>

      <section className="border-b border-[var(--color-border)] bg-white px-5 py-12 sm:px-10 sm:py-16">
        <div className="mx-auto max-w-[1240px]">
          <p className={sectionLabel}>Agent governance · Deep dive</p>
          <h1 className="mt-4 max-w-[900px] font-[family-name:var(--font-heading)] text-[38px] font-semibold leading-[1.1] tracking-[-0.04em] sm:text-[54px]">Manage the fleet. Govern the lifecycle. Protect every action.</h1>
          <p className="mt-5 max-w-[790px] text-[15px] leading-7 text-[var(--color-text-secondary)]">A practical control model for agents that act across people, tools, data, and other agents. Each agent is discoverable, accountable, identifiable, and constrained at runtime.</p>
          <nav aria-label="Governance sections" className="mt-8 flex flex-wrap gap-2">{[{ id: 'framework', label: 'Three pillars' }, { id: 'identity', label: 'Four identities' }, { id: 'flow', label: 'Runtime control' }, { id: 'perspectives', label: 'Industry perspectives' }].map((item) => <a key={item.id} href={`#${item.id}`} className="rounded-full border border-[var(--color-border)] px-4 py-2 text-[11px] font-semibold transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">{item.label}</a>)}</nav>
        </div>
      </section>

      <section id="framework" className="scroll-mt-6 px-5 py-12 sm:px-10 sm:py-16" aria-labelledby="framework-title">
        <div className="mx-auto max-w-[1240px]">
          <p className={sectionLabel}>Control model</p><h2 id="framework-title" className="mt-2 font-[family-name:var(--font-heading)] text-[28px] font-semibold tracking-[-0.03em] sm:text-[34px]">Three pillars of secure agent operations</h2>
          <div className="mt-7 grid gap-4 lg:grid-cols-3">{pillars.map((pillar) => <Card key={pillar.id} className="gap-0 border-[var(--color-border)] bg-white py-0 shadow-[0_3px_16px_rgba(20,20,20,0.035)]"><CardContent className="px-6 py-6"><span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">PILLAR {pillar.number}</span><h3 className="mt-3 font-[family-name:var(--font-heading)] text-[25px] font-semibold">{pillar.name}</h3><p className="mt-1 text-[12px] font-semibold text-[var(--color-text-secondary)]">{pillar.tagline}</p><p className="mt-4 text-[12px] leading-6 text-[var(--color-text-secondary)]">{pillar.summary}</p><a href={`#${pillar.id}`} className="mt-5 inline-block text-[11px] font-semibold text-[var(--color-primary)] hover:underline">Explore enablers →</a></CardContent></Card>)}</div>
          <div className="mt-7 space-y-5">{pillars.map((pillar) => <section key={pillar.id} id={pillar.id} className="scroll-mt-6 rounded-[14px] border border-[var(--color-border)] bg-white p-6 sm:p-8" aria-labelledby={`${pillar.id}-title`}><div className="flex flex-wrap items-baseline gap-3"><span className={sectionLabel}>{pillar.number} / {pillar.name}</span><h3 id={`${pillar.id}-title`} className="font-[family-name:var(--font-heading)] text-[21px] font-semibold">{pillar.tagline}</h3></div><div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{pillar.capabilities.map((capability) => <div key={capability.name} className="rounded-xl border border-[var(--color-border-light)] bg-[var(--color-surface)] p-5"><h4 className="font-[family-name:var(--font-heading)] text-[15px] font-semibold">{capability.name}</h4><p className="mt-3 text-[12px] leading-6 text-[var(--color-text-secondary)]">{capability.detail}</p><p className="mt-4 border-t border-[var(--color-border)] pt-4 text-[11px] leading-5"><strong className="text-[var(--color-primary)]">Evidence to look for</strong><span className="mt-1 block text-[var(--color-text-secondary)]">{capability.proof}</span></p></div>)}</div></section>)}</div>
        </div>
      </section>

      <section id="identity" className="scroll-mt-6 border-y border-[var(--color-border)] bg-white px-5 py-12 sm:px-10 sm:py-16" aria-labelledby="identity-title"><div className="mx-auto max-w-[1240px]"><p className={sectionLabel}>Identity architecture</p><h2 id="identity-title" className="mt-2 font-[family-name:var(--font-heading)] text-[28px] font-semibold tracking-[-0.03em] sm:text-[34px]">Four identities, four different authorities</h2><p className="mt-3 max-w-[800px] text-[13px] leading-6 text-[var(--color-text-secondary)]">The human, delegated token, agent workload, and agent-owned workspace account must be distinguishable in access decisions and audit records. An agent blueprint defines shared policy; each agent instance receives its own identity and grants.</p><div className="mt-7 grid gap-4 md:grid-cols-2">{identities.map((identity) => <div key={identity.code} className="rounded-[16px] border border-[var(--color-border)] bg-[#F8F8FA] p-6 sm:p-7"><span className="inline-flex rounded-lg bg-[#6250A4] px-3 py-1.5 font-[family-name:var(--font-mono)] text-[12px] font-bold text-white">{identity.code}</span><h3 className="mt-5 font-[family-name:var(--font-heading)] text-[19px] font-semibold">{identity.name}</h3><p className="mt-3 text-[13px] leading-6 text-[var(--color-text-secondary)]">{identity.detail}</p><p className="mt-4 text-[11px] text-[var(--color-text-dim)]">Example: {identity.example}</p></div>)}</div><div className="mt-5 rounded-xl border border-[rgba(var(--color-signal-rgb),0.2)] bg-[var(--color-primary-bg)] p-5 text-[12px] leading-6"><strong>Blueprint → instance → run.</strong> Define class-level constraints in the blueprint, assign a unique agent identity to each instance, and record the user delegation and short-lived credentials used by each run. SPIFFE is one open standard option for workload identity; it does not replace user-delegated authorization.</div></div></section>

      <section id="flow" className="scroll-mt-6 px-5 py-12 sm:px-10 sm:py-16" aria-labelledby="flow-title"><div className="mx-auto max-w-[1240px]"><p className={sectionLabel}>Enforcement path</p><h2 id="flow-title" className="mt-2 font-[family-name:var(--font-heading)] text-[28px] font-semibold tracking-[-0.03em] sm:text-[34px]">A governed run from request to evidence</h2><p className="mt-3 max-w-[800px] text-[13px] leading-6 text-[var(--color-text-secondary)]">Example: a code review assistant receives a user request, reads a pull request through an approved MCP server, and proposes findings. It cannot merge code without a separate approval and grant.</p><ol className="mt-7 grid gap-3 md:grid-cols-4">{[{ name: 'Identify', detail: 'Resolve user, agent instance, blueprint, sponsor, and delegated scope.' }, { name: 'Authorize', detail: 'Check registry status and the exact MCP server, tool, action, and data policy.' }, { name: 'Execute', detail: 'Run inside a sandbox; route tool and network calls through the gateway.' }, { name: 'Observe', detail: 'Correlate traces, policy decisions, tool results, risk signals, and cost.' }].map((step, index) => <li key={step.name} className="rounded-xl border border-[var(--color-border)] bg-white p-5"><span className={sectionLabel}>{String(index + 1).padStart(2, '0')}</span><h3 className="mt-2 font-[family-name:var(--font-heading)] text-[15px] font-semibold">{step.name}</h3><p className="mt-2 text-[11px] leading-5 text-[var(--color-text-secondary)]">{step.detail}</p></li>)}</ol><div className="mt-5 grid gap-4 lg:grid-cols-2"><div className="rounded-xl border border-[var(--color-border)] bg-white p-6"><h3 className="font-[family-name:var(--font-heading)] text-[17px] font-semibold">MCP tool approval</h3><p className="mt-2 text-[12px] leading-6 text-[var(--color-text-secondary)]">Request and approve specific servers and operations during onboarding. Record the owner, version, data scope, and permitted agents. Re-evaluate grants when a tool, agent, or blueprint changes.</p></div><div className="rounded-xl border border-[var(--color-border)] bg-white p-6"><h3 className="font-[family-name:var(--font-heading)] text-[17px] font-semibold">Runtime response</h3><p className="mt-2 text-[12px] leading-6 text-[var(--color-text-secondary)]">Combine conditional access, content inspection, URL and file controls, and risk signals. Unusual access spikes or unapproved destinations can trigger throttling, denial, revocation, and an operator alert.</p></div></div></div></section>

      <section className="border-t border-[var(--color-border)] bg-white px-5 py-12 sm:px-10 sm:py-16" aria-labelledby="lifecycle-title"><div className="mx-auto max-w-[1240px]"><p className={sectionLabel}>Operating lifecycle</p><h2 id="lifecycle-title" className="mt-2 font-[family-name:var(--font-heading)] text-[28px] font-semibold tracking-[-0.03em]">Automate the controls that repeat</h2><div className="mt-7 grid gap-3 md:grid-cols-4">{lifecycle.map((stage, index) => <div key={stage.name} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"><span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">{String(index + 1).padStart(2, '0')}</span><h3 className="mt-2 font-[family-name:var(--font-heading)] text-[15px] font-semibold">{stage.name}</h3><p className="mt-2 text-[11px] leading-5 text-[var(--color-text-secondary)]">{stage.detail}</p></div>)}</div><p className="mt-5 text-[12px] leading-6 text-[var(--color-text-secondary)]">Start with identity, sponsor, and scoped access; design policy templates for a fleet; threat-model each production agent; automate reviews and response; apply least privilege and continuous verification throughout.</p></div></section>

      <section id="perspectives" className="scroll-mt-6 border-t border-[var(--color-border)] px-5 py-12 sm:px-10 sm:py-16" aria-labelledby="perspectives-title"><div className="mx-auto max-w-[1240px]"><p className={sectionLabel}>Reference perspectives</p><h2 id="perspectives-title" className="mt-2 font-[family-name:var(--font-heading)] text-[28px] font-semibold tracking-[-0.03em] sm:text-[34px]">Map the model to published guidance</h2><div className="mt-7 grid gap-5 lg:grid-cols-2"><div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6 lg:col-span-2"><h3 className="font-[family-name:var(--font-heading)] text-[19px] font-semibold">Google Cloud · Gemini platform</h3><p className="mt-2 text-[12px] leading-6 text-[var(--color-text-secondary)]">Google connects a central registry, verifiable agent identity, and an enforcement gateway so permissions follow the agent across tools and destinations.</p><div className="mt-5 grid gap-3 md:grid-cols-3">{googleCapabilities.map(([name, detail]) => <div key={name} className="rounded-lg border border-[var(--color-border-light)] bg-[var(--color-surface)] p-4"><p className="text-[12px] font-semibold">{name}</p><p className="mt-2 text-[11px] leading-5 text-[var(--color-text-secondary)]">{detail}</p></div>)}</div><div className="mt-5 flex flex-wrap gap-4 text-[11px] font-semibold text-[var(--color-primary)]"><a href="https://docs.cloud.google.com/agent-registry/overview" target="_blank" rel="noreferrer" className="hover:underline">Registry ↗</a><a href="https://docs.cloud.google.com/iam/docs/agent-identity-overview" target="_blank" rel="noreferrer" className="hover:underline">Identity ↗</a><a href="https://docs.cloud.google.com/gemini-enterprise-agent-platform/govern/gateways/agent-gateway-overview" target="_blank" rel="noreferrer" className="hover:underline">Gateway ↗</a></div></div><div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6"><h3 className="font-[family-name:var(--font-heading)] text-[19px] font-semibold">AWS · Agentic AI Lens</h3><p className="mt-2 text-[12px] leading-6 text-[var(--color-text-secondary)]">AGENTSUS03 focuses on durable interaction patterns and preservation of institutional knowledge as automation scales.</p><div className="mt-5 space-y-3">{awsPractices.map(([code, title, detail]) => <div key={code} className="flex gap-3 border-t border-[var(--color-border-light)] pt-3"><span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">{code}</span><div><p className="text-[12px] font-semibold">{title}</p><p className="mt-1 text-[11px] leading-5 text-[var(--color-text-secondary)]">{detail}</p></div></div>)}</div><a href="https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsus03.html" target="_blank" rel="noreferrer" className="mt-5 inline-block text-[11px] font-semibold text-[var(--color-primary)] hover:underline">Read AWS guidance ↗</a></div><div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6"><h3 className="font-[family-name:var(--font-heading)] text-[19px] font-semibold">Microsoft · Agent Governance Toolkit</h3><p className="mt-2 text-[12px] leading-6 text-[var(--color-text-secondary)]">An open-source implementation reference spanning policy, identity, runtime, reliability, compliance, and plugin governance. Package names below are the toolkit’s capability labels; current distributions are consolidated.</p><div className="mt-5 grid gap-2 sm:grid-cols-2">{toolkit.map(([name, detail]) => <div key={name} className="rounded-lg border border-[var(--color-border-light)] bg-[var(--color-surface)] p-3"><p className="text-[11px] font-semibold">{name}</p><p className="mt-1 text-[10px] leading-4 text-[var(--color-text-secondary)]">{detail}</p></div>)}</div><a href="https://github.com/microsoft/agent-governance-toolkit" target="_blank" rel="noreferrer" className="mt-5 inline-block text-[11px] font-semibold text-[var(--color-primary)] hover:underline">View toolkit ↗</a></div></div></div></section>
    </main>
  );
}
