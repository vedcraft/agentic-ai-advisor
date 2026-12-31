// SPDX-License-Identifier: Apache-2.0
// Six-step guided journey that reuses the tab components. Steps are defined in src/services/journey.ts.
'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { WorkspaceSaveStatus } from './WorkspacePersistence';
import { useRouter } from 'next/navigation';
import { isPageEscape } from '@/lib/escape';
import { usePinnedPage } from '@/lib/pinned-page';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { useAdvisorStore } from '@/store/advisor-store';
import { JOURNEY_STEPS } from '@/services/journey';
import type { JourneyStep } from '@/types';
import { IntakeWizard } from './IntakeWizard';
import { BusinessCaseWorkspace } from '@/components/tabs/BusinessCaseWorkspace';
import { AssessDetail } from '@/components/tabs/AssessDetail';
import { ADRWorkspace } from '@/components/tabs/ADRWorkspace';
import { StackDetail } from '@/components/tabs/StackDetail';
import { ExecSummary } from '@/components/tabs/ExecSummary';
import { GeneratedArchitectureDiagram } from '@/components/tabs/GeneratedArchitectureDiagram';
import { ArchitectureDiagram } from '@/components/tabs/ArchitectureDiagram';
import { TechnicalDetailsPanel } from './TechnicalDetailsPanel';
import { TECHNICAL_DETAILS_ENABLED } from '@/services/feature-flags';

function StepRail({ current, visited, onSelect }: { current: JourneyStep; visited: JourneyStep[]; onSelect: (step: JourneyStep) => void }) {
  return <nav aria-label="Advisor steps" data-pinned-bar="" className="border-b border-[var(--color-wire)] bg-[var(--color-ink)] px-4 py-3 max-md:sticky max-md:top-0 max-md:z-20 max-md:py-1.5 sm:px-7">
    <ol data-pinned-strip="" className="mx-auto flex max-w-[1240px] gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {JOURNEY_STEPS.map((step) => {
        const isCurrent = current === step.id;
        const isVisited = visited.includes(step.id);
        return <li key={step.id} className="min-w-0 flex-1 max-md:flex-none"><button type="button" onClick={() => onSelect(step.id)} aria-current={isCurrent ? 'step' : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left max-md:min-h-10 transition-colors ${isCurrent ? 'bg-[var(--color-card)] text-[var(--color-foreground)]' : 'text-white/65 hover:bg-white/10 hover:text-white'}`}>
          <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full font-[family-name:var(--font-mono)] text-[9px] font-bold ${isCurrent ? 'bg-[var(--color-primary)] text-white' : isVisited ? 'bg-white/20 text-white' : 'border border-white/30 text-white/60'}`}>{isVisited && !isCurrent ? '✓' : String(step.id).padStart(2, '0')}</span>
          <span className="min-w-0"><span className="block truncate font-[family-name:var(--font-heading)] text-[11px] font-semibold">{step.label}</span><span className={`mt-0.5 block max-md:hidden font-[family-name:var(--font-mono)] text-[8px] uppercase tracking-[0.08em] ${isCurrent ? 'text-[var(--color-text-muted)]' : 'text-white/40'}`}>{isCurrent ? 'In progress' : isVisited ? 'Visited' : 'Available'}</span></span>
        </button></li>;
      })}
    </ol>
  </nav>;
}

function Guidance({ step }: { step: typeof JOURNEY_STEPS[number] }) {
  return <details className="group flex-none border-b border-[var(--color-border)] bg-[var(--color-surface-alt)]">
    <summary className="cursor-pointer list-none px-5 py-3.5 max-md:py-2 sm:px-8 [&::-webkit-details-marker]:hidden"><div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4"><div className="min-w-0"><div className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)] max-md:text-[11px]">Step {step.id} of {JOURNEY_STEPS.length}</div><h1 className="max-md:sr-only mt-0.5 truncate font-[family-name:var(--font-heading)] text-[17px] font-semibold leading-tight text-[var(--color-text-primary)]">{step.label}</h1></div><span className="flex-none text-xs font-semibold text-[var(--color-primary)]">Guidance <span className="inline-block transition-transform group-open:rotate-180" aria-hidden="true">⌄</span></span></div></summary>
    <div className="md:max-h-[40vh] md:overflow-y-auto border-t border-[var(--color-border-light)] px-5 py-5 sm:px-8"><div className="mx-auto max-w-[1240px]">
      <div><p className="max-w-[700px] text-[13px] leading-[1.55] text-[var(--color-text-secondary)]">{step.description}</p><div className="mt-3 flex items-start gap-2.5 text-[11px] leading-[1.45] text-[var(--color-text-dim)]"><span className="font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-[var(--color-success)]">Output</span><span>{step.output}</span></div></div>
    </div></div>
  </details>;
}

function GuidedArchitectureWorkspace() {
  return <div><GeneratedArchitectureDiagram /><StackDetail /><details className="mx-auto mb-10 max-w-[1240px] rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-5 py-4 sm:px-8"><summary className="cursor-pointer font-[family-name:var(--font-heading)] text-sm font-semibold">Reference architecture options</summary><p className="mt-2 max-w-3xl text-xs leading-[1.5] text-[var(--color-text-secondary)]">Select the patterns to show in the diagram.</p><div className="mt-4 border-t border-[var(--color-border-light)]"><ArchitectureDiagram /></div></details></div>;
}

export function GuidedJourney() {
  const { orgName, journeyStep, journeyVisited, setJourneyStep, advanceJourney, backJourney, finishJourney, exitJourney, showTechnicalDetails, toggleTechnicalDetails } = useAdvisorStore();
  const step = JOURNEY_STEPS[journeyStep - 1];
  const [summaryPreview, setSummaryPreview] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  usePinnedPage(page, journeyStep);
  const router = useRouter();
  // Escape goes back one step, and from the first step to where the journey was opened.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const state = useAdvisorStore.getState();
      if (!isPageEscape(event) || useModelSettingsStore.getState().open || state.recommendationStatus === 'generating') return;
      if (summaryPreview) setSummaryPreview(false);
      else if (state.journeyStep > 1) state.backJourney();
      else if (state.journeyReturn) state.cancelJourney();
      else router.push('/dashboard');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [router, summaryPreview]);
  const target = journeyStep === 1 ? <IntakeWizard onComplete={advanceJourney} /> : journeyStep === 2 ? <BusinessCaseWorkspace /> : journeyStep === 3 ? <AssessDetail /> : journeyStep === 4 ? (summaryPreview ? <ExecSummary /> : <ADRWorkspace />) : journeyStep === 5 ? <GuidedArchitectureWorkspace /> : <ExecSummary />;

  return <div className="flex h-[calc(100dvh-3.5rem)] flex-col overflow-hidden bg-[var(--color-background)] text-[var(--color-text-primary)]">
    {/* Below md everything but Back and Next scrolls, with the step rail pinned. From md only the step does. */}
    <div ref={page} className="max-md:not-print:relative max-md:min-h-0 max-md:flex-1 max-md:overflow-y-auto md:contents">
    <header className="flex-none border-b border-[var(--color-wire)] bg-[var(--color-ink)] px-4 py-3.5 max-md:py-2 text-white sm:px-7"><div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="max-sm:hidden font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">Guided steps</span>
      <WorkspaceSaveStatus />
    </div><div className="mt-1 truncate max-sm:text-[15px] font-[family-name:var(--font-heading)] text-[17px] font-semibold">{orgName}</div></div><div className="flex flex-none items-center gap-2">{TECHNICAL_DETAILS_ENABLED && <button type="button" onClick={toggleTechnicalDetails} aria-pressed={showTechnicalDetails} className="rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold hover:bg-white/10">Details</button>}<Link href="/dashboard" className="hidden rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold hover:bg-white/10 sm:inline-block">Dashboard</Link><button type="button" onClick={exitJourney} className="rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold hover:bg-white/10">Exit to workspace</button></div></div></header>
    <TechnicalDetailsPanel />
    <StepRail current={journeyStep} visited={journeyVisited} onSelect={(next) => { setSummaryPreview(false); setJourneyStep(next); }} />
    <div data-pinned-content="" />
    <Guidance key={journeyStep} step={step} />
    {journeyStep === 4 && <div className="border-b border-[var(--color-border)] bg-[var(--color-card)] px-5 py-2 text-center"><button type="button" onClick={() => setSummaryPreview((value) => !value)} className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[11px] font-semibold">{summaryPreview ? 'Back to decisions' : 'Preview summary'}</button></div>}
    <main className="bg-[var(--color-card)] md:min-h-0 md:flex-1 md:overflow-y-auto">{target}</main>
    </div>
    {journeyStep !== 1 && <footer className="flex-none border-t border-[var(--color-border)] bg-[var(--color-card)] px-5 py-3.5 max-md:py-2"><div className="mx-auto flex max-w-[1240px] items-center justify-between"><button type="button" onClick={backJourney} className="rounded-full border border-[var(--color-border)] px-4 py-2.5 text-[11px] font-semibold">← Back</button>{journeyStep === 6 ? <button type="button" onClick={finishJourney} className="rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-[11px] font-semibold text-white">Finish →</button> : <button type="button" onClick={advanceJourney} className="rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-[11px] font-semibold text-white">Next step →</button>}</div></footer>}
  </div>;
}
