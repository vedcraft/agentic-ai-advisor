// SPDX-License-Identifier: Apache-2.0
// Overview of the agent platform building blocks. Static content defined in this file.
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type BuildingBlock = {
  number: string;
  title: string;
  registryHref?: string;
  detailHref?: string;
  purpose: string;
  capabilities: string[];
  connection: string;
};

type BuildingBlockGroup = {
  id: string;
  label: string;
  title: string;
  description: string;
  blocks: BuildingBlock[];
};

const groups: BuildingBlockGroup[] = [
  {
    id: 'discover',
    label: 'Discover and reuse',
    title: 'Make every agent, tool, skill, and prompt findable',
    description: 'Registries give teams one inventory of approved capabilities and the relationships between them.',
    blocks: [
      {
        number: '01',
        title: 'Agent Registry and Control Center',
        registryHref: '/agent-platform/registry/agents',
        purpose: 'The agent catalog is the system of record for an agent’s owner, purpose, lifecycle, risk tier, and approved dependencies.',
        capabilities: ['Agent catalog and ownership', 'Lifecycle and approval status', 'Governance guardrails and scorecards'],
        connection: 'Links each agent to its skills, prompts, MCP tools, access policies, and operating evidence.',
      },
      {
        number: '02',
        title: 'MCP Registry',
        registryHref: '/agent-platform/registry/mcp',
        purpose: 'A governed inventory of MCP servers, exposed tools, endpoints, owners, versions, and data access scopes.',
        capabilities: ['Server and tool discovery', 'Endpoint and scope metadata', 'Approval and version history'],
        connection: 'Supplies the approved tools that enterprise skills and agents may invoke.',
      },
      {
        number: '03',
        title: 'Enterprise Skills Registry',
        registryHref: '/agent-platform/registry/skills',
        purpose: 'Versioned, reusable skills describe a task, its instructions, required MCP tools, and expected evidence.',
        capabilities: ['Skill ownership and versioning', 'Skill to MCP tool mapping', 'Testing and promotion status'],
        connection: 'A skill maps to one or more approved tools; policy still decides whether an agent may use them.',
      },
      {
        number: '04',
        title: 'Approved Prompt Registry',
        registryHref: '/agent-platform/registry/prompts',
        purpose: 'Enterprise-vetted prompt templates with versioned variables, evaluation scores, and policy guardrails, ready to pin into applications.',
        capabilities: ['Versioned templates and required variables', 'CoE approval status and evaluation scorecards', 'One-click pinning to in-app prompts'],
        connection: 'Supplies approved prompt templates to agents and to the application prompts managed in Settings.',
      },
    ],
  },
  {
    id: 'operate',
    label: 'Run with context',
    title: 'Give workflows a controlled execution path',
    description: 'The workflow and runtime engines coordinate agent work, while retrieval, memory, and a context graph provide grounded enterprise context.',
    blocks: [
      {
        number: '05',
        title: 'Technical Enablers',
        purpose: 'A RAG engine retrieves cited enterprise knowledge. A memory engine manages permitted working and long-lived context with retention rules.',
        capabilities: ['Permission-aware retrieval', 'Citations and freshness', 'Memory lifecycle and deletion'],
        connection: 'Feeds relevant context into an agent run without bypassing source permissions.',
      },
      {
        number: '06',
        title: 'Workflow and Runtime Engines',
        purpose: 'The workflow engine coordinates tasks, approvals, retries, and durable state. The runtime executes each agent with scoped identity and tools.',
        capabilities: ['Workflow state and handoffs', 'Human approval points', 'Isolated execution and audit trail'],
        connection: 'Consumes registered agents, skills, and prompts, calls tools through the gateway, and records evidence.',
      },
      {
        number: '07',
        title: 'Enterprise Context Graph',
        purpose: 'Connects people, systems, data, policies, processes, and business entities so agents can reason over relationships.',
        capabilities: ['Entity and relationship model', 'Source provenance', 'Policy-filtered context'],
        connection: 'Enriches retrieval and workflow decisions with relationships that a document search alone may miss.',
      },
    ],
  },
  {
    id: 'govern',
    label: 'Govern every action',
    title: 'Put access and policy on the execution path',
    description: 'Governance defines the rules. The agent gateway applies them at resource boundaries and records what happened.',
    blocks: [
      {
        number: '08',
        title: 'Governance',
        detailHref: '/agent-platform/governance',
        purpose: 'Defines agent access policies, security rules, prompt approval gates, observability requirements, and scorecards for quality, risk, and performance.',
        capabilities: ['Agent access and security policy', 'CEL conditions for custom rules', 'Observability and agent scorecards'],
        connection: 'Supplies policy and evaluation criteria to the gateway, runtime, and feedback loop.',
      },
      {
        number: '09',
        title: 'Agent Gateway',
        purpose: 'Enforces unified access policies through an identity-aware proxy for agent principals and the resources they call.',
        capabilities: ['Allow or deny registered agents, MCP servers, and endpoints', 'Control unregistered endpoint access', 'Enforce quotas and cost guardrails'],
        connection: 'Checks identity, resource, action, and context before a tool or endpoint call proceeds.',
      },
    ],
  },
  {
    id: 'improve',
    label: 'Measure and improve',
    title: 'Close the loop on cost and quality',
    description: 'Track the cost of accepted outcomes and use observed results to improve agents, skills, policies, and models.',
    blocks: [
      {
        number: '10',
        title: 'Agent Cost and FinOps',
        purpose: 'An LLM gateway attributes model usage to agents and workflows, applies budgets, and supports routing choices.',
        capabilities: ['Usage and cost attribution', 'Budgets and model routing', 'Cost per accepted outcome'],
        connection: 'Pairs spend data with agent scorecards so cost can be judged alongside quality and risk.',
      },
      {
        number: '11',
        title: 'Agent Training and Feedback Loop',
        purpose: 'Captures human feedback, evaluations, incidents, and outcome data to guide controlled changes to agent behavior.',
        capabilities: ['Human feedback and evaluations', 'Versioned improvement proposals', 'Promotion and rollback evidence'],
        connection: 'Feeds approved improvements back into the agent, skill, prompt, and policy registries.',
      },
    ],
  },
];

const operatingFlow = [
  { step: 'Discover', detail: 'Select an approved agent, skill, prompt, and MCP tool.' },
  { step: 'Authorize', detail: 'Check identity, policy conditions, and budget.' },
  { step: 'Execute', detail: 'Run the workflow with governed context.' },
  { step: 'Observe', detail: 'Capture traces, outcomes, risk, and cost.' },
  { step: 'Improve', detail: 'Review feedback before promoting changes.' },
];

function BuildingBlockCard({ block }: { block: BuildingBlock }) {
  const href = block.detailHref ?? block.registryHref;
  return (
    <Card className={cn('relative h-full gap-0 border-[var(--color-border)] bg-white py-0 shadow-[0_3px_16px_rgba(20,20,20,0.035)]', href && 'transition hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-[0_12px_30px_rgba(20,20,20,0.08)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]')}>
      <CardHeader className="items-start justify-start gap-3 border-b border-[var(--color-border-light)] px-5 py-5">
        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[9px] bg-[var(--color-primary-bg)] font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">{block.number}</span>
        <CardTitle className="pt-1 font-[family-name:var(--font-heading)] text-[17px] leading-[1.25] tracking-[-0.02em] text-[var(--color-text-primary)]">{block.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col px-5 py-5">
        <p className="text-[13px] leading-6 text-[var(--color-text-secondary)]">{block.purpose}</p>
        <ul className="mt-4 space-y-2" aria-label={`${block.title} capabilities`}>
          {block.capabilities.map((capability) => (
            <li key={capability} className="flex gap-2 text-[12px] leading-[1.45] text-[var(--color-text-primary)]">
              <span className="mt-[6px] h-1.5 w-1.5 flex-none rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
              <span>{capability}</span>
            </li>
          ))}
        </ul>
        <p className="mt-auto border-t border-[var(--color-border-light)] pt-4 text-[11px] leading-[1.5] text-[var(--color-text-dim)]"><span className="font-semibold text-[var(--color-text-primary)]">Connection:</span> {block.connection}</p>
        {href && <><span className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-primary)] px-4 py-2 text-[11px] font-semibold text-white">{block.detailHref ? 'Explore governance deep dive' : 'Explore illustrative view'} <span aria-hidden="true">→</span></span><Link href={href} className="absolute inset-0 rounded-[13px]" aria-label={`Explore ${block.title} ${block.detailHref ? 'deep dive' : 'illustrative view'}`} /></>}
      </CardContent>
    </Card>
  );
}

export function EnterpriseAgentPlatform() {
  return (
    <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <header className="border-b border-[var(--color-border)] bg-white px-5 py-4 sm:px-10">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Agentic AI Advisor Playbook</p>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Enterprise agent platform blueprint</p>
          </div>
          <Link href="/" className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">Dashboard</Link>
        </div>
      </header>

      <section className="border-b border-[var(--color-border)] bg-white px-5 py-12 sm:px-10 sm:py-16">
        <div className="mx-auto max-w-[1240px]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[var(--color-primary-bg)] px-3 py-1 font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Architecture blueprint</span>
            <span className="text-xs text-[var(--color-text-muted)]">11 building blocks · 4 capability groups</span>
          </div>
          <h1 className="mt-5 max-w-[860px] font-[family-name:var(--font-heading)] text-[38px] font-semibold leading-[1.1] tracking-[-0.04em] sm:text-[55px]">An enterprise control plane for agents</h1>
          <p className="mt-5 max-w-[800px] text-[16px] leading-7 text-[var(--color-text-secondary)]">A common way to discover agents, tools, skills, and prompts, govern what they can access, run workflows with trusted context, and improve performance from measured outcomes.</p>
          <p className="mt-4 max-w-[800px] text-[12px] leading-5 text-[var(--color-text-dim)]">This page describes a target operating architecture. It is not a live registry, gateway, policy editor, or runtime.</p>
          <Link href="/workspace?tab=architecture" className="mt-6 inline-flex rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-signal-dark)]">Build your target architecture →</Link>
          <nav aria-label="Building block groups" className="mt-8 flex flex-wrap gap-2">
            {groups.map((group) => <a key={group.id} href={`#${group.id}`} className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-[11px] font-semibold text-[var(--color-text-primary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">{group.label}</a>)}
          </nav>
        </div>
      </section>

      <section aria-labelledby="operating-flow" className="px-5 py-9 sm:px-10 sm:py-12">
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-[700px]">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">How the blocks work together</p>
            <h2 id="operating-flow" className="mt-2 font-[family-name:var(--font-heading)] text-[27px] font-semibold tracking-[-0.03em]">One governed operating loop</h2>
          </div>
          <ol className="mt-6 grid gap-3 md:grid-cols-5">
            {operatingFlow.map((item, index) => (
              <li key={item.step} className={cn('relative rounded-xl border border-[var(--color-border)] bg-white p-4', index === 1 && 'border-[rgba(var(--color-signal-rgb),0.25)] bg-[var(--color-primary-bg)]')}>
                <div className="flex items-center gap-2"><span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">{String(index + 1).padStart(2, '0')}</span><strong className="font-[family-name:var(--font-heading)] text-[13px]">{item.step}</strong></div>
                <p className="mt-2 text-[11px] leading-[1.5] text-[var(--color-text-secondary)]">{item.detail}</p>
                {index < operatingFlow.length - 1 && <span className="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[var(--color-primary)] md:block" aria-hidden="true">→</span>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {groups.map((group) => (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="scroll-mt-5 border-t border-[var(--color-border)] px-5 py-10 sm:px-10 sm:py-14">
          <div className="mx-auto max-w-[1240px]">
            <div className="max-w-[790px]">
              <p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">{group.label}</p>
              <h2 id={`${group.id}-title`} className="mt-2 font-[family-name:var(--font-heading)] text-[26px] font-semibold tracking-[-0.03em] sm:text-[32px]">{group.title}</h2>
              <p className="mt-3 text-[13px] leading-6 text-[var(--color-text-secondary)]">{group.description}</p>
            </div>
            <div className={cn('mt-7 grid gap-4', group.blocks.length % 2 === 0 ? 'lg:grid-cols-2' : 'lg:grid-cols-3')}>
              {group.blocks.map((block) => <BuildingBlockCard key={block.number} block={block} />)}
            </div>
            {group.id === 'govern' && (
              <div className="mt-5 rounded-xl border border-[var(--color-border)] bg-white p-5 sm:p-6">
                <p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Illustrative CEL condition</p>
                <p className="mt-2 text-[12px] leading-5 text-[var(--color-text-secondary)]">A condition editor can combine agent identity, resource classification, action, and request context. The expression below illustrates a rule; a production editor would need a defined attribute schema, validation, and test cases.</p>
                <code className="mt-4 block overflow-x-auto rounded-lg bg-[#171719] px-4 py-3 font-[family-name:var(--font-mono)] text-[11px] leading-5 text-white">principal.department == &quot;Finance&quot; &amp;&amp; resource.classification != &quot;Restricted&quot;</code>
              </div>
            )}
          </div>
        </section>
      ))}

      <section className="bg-[#171719] px-5 py-10 text-white sm:px-10 sm:py-12">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-light)]">Related decision workspace</p>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-[23px] font-semibold">Test this blueprint against your maturity and target architecture</h2>
            <p className="mt-2 max-w-[730px] text-[12px] leading-5 text-[#D3D3D7]">Use the Advisor to assess current capabilities and the architecture builder to examine target choices and gaps.</p>
          </div>
          <Link href="/workspace?tab=architecture" className="w-fit flex-none rounded-full bg-[var(--color-primary)] px-5 py-3 text-[12px] font-semibold text-white transition hover:bg-[var(--color-signal-dark)]">Open architecture workspace →</Link>
        </div>
      </section>
    </main>
  );
}
