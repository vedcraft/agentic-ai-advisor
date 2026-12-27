// SPDX-License-Identifier: Apache-2.0
// Shared screen for stages 4 to 6 (Test, Deploy, Maintain).
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DarkFactoryPersistence, saveDarkFactoryWorkspace } from './DarkFactoryPersistence';
import { DarkFactoryCopilot } from './DarkFactoryCopilot';
import { useDarkFactoryStore } from '@/store/dark-factory-store';
import type { FactoryJourneyStep } from '@/types/dark-factory';
import { ArtifactHandoff } from './ArtifactHandoff';

const steps = ['Plan', 'Design', 'Build', 'Test', 'Deploy', 'Maintain'];

const content: Record<4 | 5 | 6, { title: string; description: string; previousPath: string; previousLabel: string; nextPath: string; nextStep: FactoryJourneyStep; action: string }> = {
  4: { title: 'Give agents a feedback loop', description: 'Make local tests, builds, and visual checks part of done. Protect them with continuous evaluations so the agent configuration is tested just like the code it writes.', previousPath: '/dark-factory/controls', previousLabel: '← Back to build', nextPath: '/dark-factory/agent-mesh', nextStep: 5, action: 'Next step →' },
  5: { title: 'Deploy through review and approval gates', description: 'Apply layered review to every change, keep human approval for judgment and risk, and let the agent act up to - but never through - the production gate.', previousPath: '/dark-factory/architecture', previousLabel: '← Back to test', nextPath: '/dark-factory/roadmap', nextStep: 6, action: 'Next step →' },
  6: { title: 'Close the loop in production', description: 'Use deterministic control bands to detect problems, let an agent diagnose within its approved limits, and write the result back into the next intent for human triage.', previousPath: '/dark-factory/agent-mesh', previousLabel: '← Back to deploy', nextPath: '/dark-factory', nextStep: 6, action: 'Finish journey →' },
};

export function DarkFactoryJourneyStep({ step }: { step: 4 | 5 | 6 }) {
  const router = useRouter();
  const { persistenceStatus } = useDarkFactoryStore();
  const details = content[step];

  const continueJourney = async () => {
    useDarkFactoryStore.getState().setCurrentStep(details.nextStep);
    if (await saveDarkFactoryWorkspace()) router.push(details.nextPath);
  };

  return <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
    <DarkFactoryPersistence />
    <header className="border-b border-[#2A2A2A] bg-black px-5 py-4 text-white sm:px-8"><div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4"><div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">AI Software Factory · Guided Journey</p><p className="mt-1 font-[family-name:var(--font-heading)] text-[17px] font-semibold">{steps[step - 1]}</p></div><Link href="/dark-factory" className="rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold">Overview</Link></div></header>
    <nav aria-label="AI Software Factory journey steps" className="border-b border-[var(--color-border)] bg-white px-5 py-3 sm:px-8"><ol className="mx-auto flex max-w-[1240px] gap-2 overflow-x-auto">{steps.map((label, index) => <li key={label} className="flex min-w-[145px] flex-1 items-center gap-2"><span className={`flex h-6 w-6 items-center justify-center rounded-full font-[family-name:var(--font-mono)] text-[9px] font-bold ${index <= step - 1 ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] text-[var(--color-text-muted)]'}`}>{index < step - 1 ? '✓' : String(index + 1).padStart(2, '0')}</span><span className={`text-[10px] font-semibold ${index === step - 1 ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]'}`}>{label}</span></li>)}</ol></nav>
    <section className="mx-auto max-w-[1240px] px-5 py-9 sm:px-8"><p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Stage {step} of 6 · {steps[step - 1]}</p><h1 className="mt-2 max-w-[760px] font-[family-name:var(--font-heading)] text-[34px] font-semibold tracking-[-0.04em]">{details.title}</h1><p className="mt-3 max-w-[760px] text-sm leading-6 text-[var(--color-text-secondary)]">{details.description}</p><ArtifactHandoff stage={step} /><div className="mt-8 flex flex-wrap gap-3"><Link href={details.previousPath} className="rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-sm font-semibold">{details.previousLabel}</Link><button type="button" onClick={() => void continueJourney()} disabled={persistenceStatus === 'saving'} className="rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-45">{details.action}</button></div></section>
    <DarkFactoryCopilot />
  </main>;
}
