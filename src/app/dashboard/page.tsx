import Link from 'next/link';
import { ModelSetupBanner } from '@/components/dashboard/ModelSetupBanner';
import { AdvisorCopilot } from '@/components/layout/AdvisorCopilot';
import { WorkspaceManager } from '@/components/dashboard/WorkspaceManager';

const journeys = [
  {
    number: '01',
    title: 'Build Agentic AI use cases for your enterprise',
    purpose: 'Find the opportunities worth pursuing and turn them into a business case.',
    outcome: 'Use case portfolio and investment case',
    action: 'Build use cases',
    href: '/workspace?journey=use-cases',
  },
  {
    number: '02',
    title: 'Measure Agentic AI Maturity Model',
    purpose: 'See where your organization is ready and which capabilities need attention.',
    outcome: 'Capability baseline and priority gaps',
    action: 'Measure maturity',
    href: '/workspace?tab=assess',
  },
  {
    number: '03',
    title: 'Build Agentic AI Platform in your enterprise',
    purpose: 'Design the shared platform, governance, and runtime your agents will need.',
    outcome: 'Platform blueprint and target architecture choices',
    action: 'Design the platform',
    href: '/agent-platform',
  },
  {
    number: '04',
    title: 'Build End-to-end Software AI Factory',
    purpose: 'Connect planning, building, testing, and release in a governed delivery loop.',
    outcome: 'Software factory operating model',
    action: 'Build the factory',
    href: '/dark-factory',
  },
] as const;

export default function DashboardPage() {
  return <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">

    <div className="mx-auto max-w-[1180px] px-6 pb-16 pt-10 sm:px-10 sm:pt-14">
      <div className="max-w-[780px]">
        <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Your path</p>
        <h1 className="mt-3 font-[family-name:var(--font-heading)] text-[36px] font-semibold leading-[1.12] tracking-[-0.04em] sm:text-[50px]">From enterprise opportunity to AI delivery.</h1>
        <p className="mt-5 text-base leading-7 text-[var(--color-text-secondary)] sm:text-lg">Follow these four journeys in order, or open the one you need today. Each journey leads to a concrete decision or plan.</p>
      </div>

      <ModelSetupBanner />

      <section className="mt-10" aria-labelledby="journeys-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <h2 id="journeys-heading" className="font-[family-name:var(--font-heading)] text-xl font-semibold">Four journeys</h2>
          <p className="text-xs text-[var(--color-text-muted)]">Opportunity → Readiness → Platform → Delivery</p>
        </div>
        <ol className="grid gap-4 md:grid-cols-2">
          {journeys.map((journey, index) => <li key={journey.number}>
            <Link href={journey.href} className={`group flex h-full flex-col rounded-2xl border bg-[var(--color-card)] p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-md sm:p-7 ${index === 0 ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary-bg)] font-[family-name:var(--font-mono)] text-sm font-bold text-[var(--color-primary)]">{journey.number}</span>
                {index === 0 && <span className="rounded-full bg-[var(--color-primary-bg)] px-3 py-1 font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Start here</span>}
              </div>
              <h3 className="mt-5 max-w-[440px] font-[family-name:var(--font-heading)] text-xl font-semibold leading-tight tracking-[-0.025em] sm:text-[23px]">{journey.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-[var(--color-text-secondary)]">{journey.purpose}</p>
              <div className="mt-6 border-t border-[var(--color-border)] pt-4">
                <p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">You will leave with · {journey.outcome}</p>
                <span className="mt-4 inline-flex items-center text-sm font-semibold text-[var(--color-primary)] group-hover:underline">{journey.action} <span aria-hidden="true" className="ml-2">→</span></span>
              </div>
            </Link>
          </li>)}
        </ol>
      </section>

      

      <details id="workspaces" className="scroll-mt-16 group mt-10 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-[family-name:var(--font-heading)] text-base font-semibold [&::-webkit-details-marker]:hidden">Saved workspaces <span className="text-sm text-[var(--color-primary)] group-open:rotate-180" aria-hidden="true">⌄</span></summary>
        <div className="border-t border-[var(--color-border)] px-5 pb-5 [&_section]:mt-5"><WorkspaceManager /></div>
      </details>
    </div>
    <AdvisorCopilot home />
  </main>;
}
