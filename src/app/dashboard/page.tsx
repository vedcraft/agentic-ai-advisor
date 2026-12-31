// SPDX-License-Identifier: Apache-2.0
// Route "/dashboard": entry cards for each journey, saved workspaces and the home-page assistant.
import { ModelSetupBanner } from '@/components/dashboard/ModelSetupBanner';
import { AdvisorCopilot } from '@/components/layout/AdvisorCopilot';
import { JourneyLink, WorkspaceManager } from '@/components/dashboard/WorkspaceManager';

const journeys = [
  {
    number: '01',
    title: 'Agentic AI Use Cases and Guided Planning Flow',
    purpose: 'Define scope, priorities and constraints. Compare use cases by cost, benefit and feasibilityi. Review architecture decisions and define target architecture (high-level)',
    outcome: 'Use case portfolio, NPV and ROI, Agentic AI Roadmap',
    action: 'Build use cases, target state',
    href: '/workspace?journey=use-cases',
  },
  {
    number: '02',
    title: 'Agentic AI Capability Maturity Assessment',
    purpose: 'Rate agentic ai capability layers against defined levels, from entry points to runtime. Make Architecture Decisions Decisions (ADRs). Build Reference Architecture (high-level)',
    outcome: 'Baseline maturity and capability gaps',
    action: 'Assess platform maturity',
    href: '/workspace?tab=assess',
  },
  {
    number: '03',
    title: 'Agentic AI Platform Governance Blueprint',
    purpose: 'Conceptualize Agent Registry, MCP Registry, Enterprise Skills Registry, and Prompt Registry at Enterprise-level',
    outcome: 'Platform foundational building blocks and their controls at Enterprise. Illustrative Target State for Agentic AI Governance',
    action: 'Define the platform governance',
    href: '/agent-platform',
  },
  {
    number: '04',
    title: 'AI-SDLC Blueprint (Software AI Factory - Guided Flow)',
    purpose: 'Define the AI-native SDLC flow, team organization, and flow with an illustrative team for Software AI Factory',
    outcome: 'Intent, specification and plan definition for AI-SDLC. Illustraive Target State for Software AI Factory Automation',
    action: 'Define the AI Factory lifecycle',
    href: '/software-ai-factory',
  },
] as const;

export default function DashboardPage() {
  return <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">

    <div className="mx-auto max-w-[1180px] px-6 pb-16 pt-5 sm:px-10 sm:pt-6">
      <div>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-[30px]">Agentic AI architecture workspace</h1>
        <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">Work through the four areas in order, or open the one you need.</p>
      </div>

      <section className="mt-5" aria-labelledby="journeys-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <h2 id="journeys-heading" className="font-[family-name:var(--font-heading)] text-xl font-semibold">Work areas</h2>
        </div>
        <ol className="grid gap-4 md:grid-cols-2">
          {journeys.map((journey, index) => <li key={journey.number}>
            <JourneyLink href={journey.href} className={`group flex h-full flex-col rounded-2xl border bg-[var(--color-card)] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-md ${index === 0 ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary-bg)] font-[family-name:var(--font-mono)] text-sm font-bold text-[var(--color-primary)]">{journey.number}</span>
                {index === 0 && <span className="rounded-full bg-[var(--color-primary-bg)] px-3 py-1 font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Start here</span>}
              </div>
              <h3 className="mt-3 max-w-[440px] font-[family-name:var(--font-heading)] text-xl font-semibold leading-tight tracking-[-0.025em] sm:text-[23px]">{journey.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-[var(--color-text-secondary)]">{journey.purpose}</p>
              <div className="mt-4 border-t border-[var(--color-border)] pt-4">
                <p className="text-xs text-[var(--color-text-secondary)]"><span className="font-semibold">Output:</span> {journey.outcome}</p>
                <span className="mt-4 inline-flex items-center text-sm font-semibold text-[var(--color-primary)] group-hover:underline">{journey.action} <span aria-hidden="true" className="ml-2">→</span></span>
              </div>
            </JourneyLink>
          </li>)}
        </ol>
      </section>

      <ModelSetupBanner />
      <WorkspaceManager />
    </div>
    <AdvisorCopilot home />
  </main>;
}
