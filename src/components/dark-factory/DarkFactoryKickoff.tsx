// SPDX-License-Identifier: Apache-2.0
// Landing page that introduces the six factory stages.
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const journeySteps = [
  { number: '01', title: 'Plan', detail: 'Record the problem, constraints and success measure.', output: 'intent.md' },
  { number: '02', title: 'Design', detail: 'Turn the approved intent into requirements and a design.', output: 'spec.md' },
  { number: '03', title: 'Build', detail: 'Approve the implementation plan, then build within its file boundary and guardrails.', output: 'plan.md + tested diff' },
  { number: '04', title: 'Test', detail: 'Run tests, builds and evaluations. Keep the results.', output: 'Evidence from tests and evals' },
  { number: '05', title: 'Deploy', detail: 'Review behavior, security and compliance. A person approves the production release.', output: 'Reviewed PR and release record' },
  { number: '06', title: 'Maintain', detail: 'Monitor thresholds. Record each breach as a new intent.', output: 'Incident record → next intent' },
] as const;

// What the POD studio does today, in order, and what it does not do yet.
const podFlow = [
  { title: 'Set up the team', detail: 'Org units, personas and organizational context.' },
  { title: 'Discover and design', detail: 'Requirements, product scope and architecture.' },
  { title: 'Break into stories', detail: 'Small stories with acceptance criteria.' },
  { title: 'Design per story', detail: 'The assigned developer designs each story.' },
  { title: 'Review and decide', detail: 'Security review, then a release recommendation.' },
] as const;
const notYet = ['Writes no code and runs no tests or deployments', 'No approval gates are enforced', 'Runs are saved only in your browser', 'No shared team workspace', 'One step runs at a time'] as const;

export function DarkFactoryKickoff() {
  return (
    <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <header className="border-b border-[var(--color-border)] bg-white px-6 py-5 sm:px-10">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">AI Software Factory</p>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Software delivery with agents and approval gates</p>
          </div>
          <Link href="/" className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">Dashboard</Link>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-white px-6 py-14 sm:px-10 sm:py-20">
        <div className="absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full bg-[var(--color-primary-bg)] blur-[110px]" aria-hidden="true" />
        <div className="absolute -bottom-36 left-[12%] h-[340px] w-[340px] rounded-full bg-[#F1F0FF] blur-[100px]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <h1 className="max-w-[760px] font-[family-name:var(--font-heading)] text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[44px]">Software delivery lifecycle with agents (Software AI Factory)</h1>
            <p className="mt-6 max-w-[720px] text-base leading-7 text-[var(--color-text-secondary)] sm:text-lg">Six stages from plan to maintain. Each produces a document or test result that a person reviews before the next stage starts.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/software-ai-factory/charter" className="rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-signal-dark)]">Create intent →</Link>
              <Link href="/software-ai-factory/pods" className="rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-sm font-semibold text-[var(--color-text-primary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">Open POD studio · early preview →</Link>
              <Link href="#how-it-works" className="rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-sm font-semibold text-[var(--color-text-primary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">What works today</Link>
            </div>
          </div>

          <Card className="gap-0 border-[var(--color-border)] bg-white py-0 shadow-[0_12px_35px_rgba(20,20,20,0.07)]">
            <CardHeader className="border-b border-[var(--color-border)] px-6 py-5">
              <div>
                <CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Operating principle</CardDescription>
                <CardTitle className="mt-2 text-xl text-[var(--color-text-primary)]">People approve, agents execute</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="px-6 py-5">
              <p className="text-sm leading-6 text-[var(--color-text-secondary)]">Agents draft, build and test within set limits. A named person approves each stage and owns the risk decision.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="journey" className="scroll-mt-6 px-6 py-14 sm:px-10 sm:py-18">
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-[760px]">
            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-[30px] font-semibold tracking-[-0.035em] sm:text-[40px]">Stages and outputs</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--color-text-secondary)]">Each output is the input to the next stage. Together they form the audit trail.</p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {journeySteps.map((step, index) => (
              <Card key={step.number} className={`bg-white ${index === 0 ? 'border-[rgba(var(--color-signal-rgb),0.35)] shadow-[0_8px_24px_rgba(var(--color-signal-rgb),0.07)]' : 'border-[var(--color-border)]'}`}>
                <CardHeader className="items-start px-5">
                  <span className="font-[family-name:var(--font-mono)] text-[11px] font-bold text-[var(--color-primary)]">{step.number}</span>
                  {index === 0 && <span className="rounded-full bg-[var(--color-primary-bg)] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Start here</span>}
                </CardHeader>
                <CardContent className="px-5 pb-2">
                  <CardTitle className="text-base text-[var(--color-text-primary)]">{step.title}</CardTitle>
                  <CardDescription className="mt-2 min-h-[54px] text-xs text-[var(--color-text-secondary)]">{step.detail}</CardDescription>
                  <p className="mt-4 border-t border-[var(--color-border)] pt-3 font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">Output · {step.output}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-6 border-y border-[var(--color-border)] bg-white px-6 py-14 sm:px-10 sm:py-18">
        <div className="mx-auto max-w-[1240px]">
          <p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Early preview</p>
          <h2 className="mt-3 font-[family-name:var(--font-heading)] text-[30px] font-semibold tracking-[-0.035em] sm:text-[40px]">What works today</h2>
          <p className="mt-3 max-w-[760px] text-sm leading-6 text-[var(--color-text-secondary)]">The POD studio runs agent personas through planning and design, and hands you Markdown artifacts to review. It is not a finished product.</p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {podFlow.map((item, index) => (
              <li key={item.title} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <span className="block font-[family-name:var(--font-mono)] text-[9px] text-[var(--color-primary)]">{String(index + 1).padStart(2, '0')}</span>
                <strong className="mt-2 block text-sm">{item.title}</strong>
                <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">{item.detail}</p>
              </li>
            ))}
          </ol>
          <h3 className="mt-8 text-sm font-semibold">Current limits</h3>
          <ul className="mt-3 flex flex-wrap gap-2">{notYet.map((item) => <li key={item} className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)]">{item}</li>)}</ul>
        </div>
      </section>

    </main>
  );
}
