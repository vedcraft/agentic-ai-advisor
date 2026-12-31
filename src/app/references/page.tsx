// SPDX-License-Identifier: Apache-2.0
// Route "/references": the published sources behind the advisor. Other screens link here from a footnote.
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ReferenceSection } from '@/components/layout/ReferenceNote';
import { LAYERS } from '@/data';
import { REGISTRY_PROMPTS } from '@/data/prompt-registry';
import { SANDBOX_OPTIONS } from '@/data/sandboxes';

export const metadata: Metadata = { title: 'References · Vedcraft Agentic AI Advisor' };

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

const link = 'font-semibold text-[var(--color-primary)] hover:underline';

function Section({ id, title, intro, children }: { id: ReferenceSection; title: string; intro: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 border-t border-[var(--color-border)] py-8">
      <h2 id={`${id}-title`} className="font-[family-name:var(--font-heading)] text-[22px] font-semibold tracking-[-0.02em]">{title}</h2>
      <p className="mt-2 max-w-[760px] text-[13px] leading-6 text-[var(--color-text-secondary)]">{intro}</p>
      {children}
    </section>
  );
}

export default function ReferencesPage() {
  const sourcedPrompts = REGISTRY_PROMPTS.filter((prompt) => prompt.source);
  return (
    <main className="min-h-screen bg-[var(--color-surface)] px-5 py-8 text-[var(--color-text-primary)] sm:px-10 sm:py-12">
      <div className="mx-auto max-w-[1080px]">
        <Link href="/dashboard" className="text-[13px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">← Dashboard</Link>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-[32px] font-semibold tracking-[-0.03em]">References</h1>
        <p className="mb-8 mt-2 max-w-[760px] text-[14px] leading-6 text-[var(--color-text-secondary)]">Published frameworks, guidance and documentation used across the advisor.</p>

        <Section id="maturity" title="Maturity frameworks" intro="How each assessment layer relates to published maturity frameworks.">
          <dl className="mt-5 grid gap-4 md:grid-cols-2">
            {LAYERS.filter((layer) => layer.maturitySignals?.length).map((layer) => (
              <div key={layer.num} className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-card)] p-5">
                <dt className="text-[14px] font-semibold"><span className="mr-2 font-[family-name:var(--font-mono)] text-[11px] text-[var(--color-primary)]">{layer.num}</span>{layer.name}</dt>
                {layer.maturitySignals?.map((signal) => (
                  <dd key={signal.framework + signal.levelName} className="mt-3 text-[13px] leading-5 text-[var(--color-text-secondary)]">
                    <span className="font-semibold text-[var(--color-text-primary)]">{signal.framework} · {signal.levelName}</span>
                    <span className="block">{signal.keyIndicator}</span>
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </Section>

        <Section id="governance" title="Agent governance guidance" intro="How the governance model maps to published vendor guidance.">
          <div className="mt-7 grid gap-5 lg:grid-cols-2"><div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6 lg:col-span-2"><h3 className="font-[family-name:var(--font-heading)] text-[19px] font-semibold">Google Cloud · Gemini platform</h3><p className="mt-2 text-[12px] leading-6 text-[var(--color-text-secondary)]">Google connects a central registry, verifiable agent identity, and an enforcement gateway so permissions follow the agent across tools and destinations.</p><div className="mt-5 grid gap-3 md:grid-cols-3">{googleCapabilities.map(([name, detail]) => <div key={name} className="rounded-lg border border-[var(--color-border-light)] bg-[var(--color-surface)] p-4"><p className="text-[12px] font-semibold">{name}</p><p className="mt-2 text-[11px] leading-5 text-[var(--color-text-secondary)]">{detail}</p></div>)}</div><div className="mt-5 flex flex-wrap gap-4 text-[11px] font-semibold text-[var(--color-primary)]"><a href="https://docs.cloud.google.com/agent-registry/overview" target="_blank" rel="noreferrer" className="hover:underline">Registry ↗</a><a href="https://docs.cloud.google.com/iam/docs/agent-identity-overview" target="_blank" rel="noreferrer" className="hover:underline">Identity ↗</a><a href="https://docs.cloud.google.com/gemini-enterprise-agent-platform/govern/gateways/agent-gateway-overview" target="_blank" rel="noreferrer" className="hover:underline">Gateway ↗</a></div></div><div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6"><h3 className="font-[family-name:var(--font-heading)] text-[19px] font-semibold">AWS · Agentic AI Lens</h3><p className="mt-2 text-[12px] leading-6 text-[var(--color-text-secondary)]">AGENTSUS03 focuses on durable interaction patterns and preservation of institutional knowledge as automation scales.</p><div className="mt-5 space-y-3">{awsPractices.map(([code, title, detail]) => <div key={code} className="flex gap-3 border-t border-[var(--color-border-light)] pt-3"><span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">{code}</span><div><p className="text-[12px] font-semibold">{title}</p><p className="mt-1 text-[11px] leading-5 text-[var(--color-text-secondary)]">{detail}</p></div></div>)}</div><a href="https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsus03.html" target="_blank" rel="noreferrer" className="mt-5 inline-block text-[11px] font-semibold text-[var(--color-primary)] hover:underline">Read AWS guidance ↗</a></div><div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6"><h3 className="font-[family-name:var(--font-heading)] text-[19px] font-semibold">Microsoft · Agent Governance Toolkit</h3><p className="mt-2 text-[12px] leading-6 text-[var(--color-text-secondary)]">An open-source implementation reference spanning policy, identity, runtime, reliability, compliance, and plugin governance. Package names below are the toolkit’s capability labels; current distributions are consolidated.</p><div className="mt-5 grid gap-2 sm:grid-cols-2">{toolkit.map(([name, detail]) => <div key={name} className="rounded-lg border border-[var(--color-border-light)] bg-[var(--color-surface)] p-3"><p className="text-[11px] font-semibold">{name}</p><p className="mt-1 text-[10px] leading-4 text-[var(--color-text-secondary)]">{detail}</p></div>)}</div><a href="https://github.com/microsoft/agent-governance-toolkit" target="_blank" rel="noreferrer" className="mt-5 inline-block text-[11px] font-semibold text-[var(--color-primary)] hover:underline">View toolkit ↗</a></div></div>
        </Section>

        <Section id="sandboxes" title="Agent sandboxes" intro="Vendor and project documentation for the sandbox options in Tech stack.">
          <ul className="mt-5 grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-2 md:grid-cols-3">
            {SANDBOX_OPTIONS.map((option) => <li key={option.id}><a href={option.url} target="_blank" rel="noreferrer" className={`inline-block py-2 ${link}`}>{option.name} ↗</a></li>)}
          </ul>
        </Section>

        <Section id="prompts" title="Prompt templates" intro="Papers that the registry’s published prompt templates come from.">
          <ul className="mt-5 space-y-1 text-[13px]">
            {sourcedPrompts.map((prompt) => <li key={prompt.code}><a href={prompt.source} target="_blank" rel="noreferrer" className={`inline-block py-2 ${link}`}>{prompt.name} ↗</a></li>)}
          </ul>
        </Section>
      </div>
    </main>
  );
}
