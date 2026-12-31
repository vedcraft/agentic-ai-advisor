// SPDX-License-Identifier: Apache-2.0
// Stage 3 (Build): implementation plan, tests and guardrails.
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DarkFactoryPersistence, saveDarkFactoryWorkspace } from './DarkFactoryPersistence';
import { DarkFactoryCopilot } from './DarkFactoryCopilot';
import { ArtifactHandoff } from './ArtifactHandoff';
import { useDarkFactoryStore } from '@/store/dark-factory-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { toggleTo } from '@/services/screen-fields';

const steps = ['Plan', 'Design', 'Build', 'Test', 'Deploy', 'Maintain'];
const guardrailOptions = [
  'Tests must pass before review',
  'Protected paths require approval',
  'Secrets must not enter the diff',
  'Formatting and linting run after edits',
  'Production changes require a release approval',
];

export function DarkFactoryControlsStep() {
  const router = useRouter();
  const { persistenceStatus, buildPlan, plannedFiles, proofTests, buildGuardrails, setBuildPlan, setPlannedFiles, setProofTests, toggleBuildGuardrail } = useDarkFactoryStore();

  useScreenFields([
    { id: 'buildPlan', label: 'Implementation plan', value: buildPlan, set: setBuildPlan },
    { id: 'plannedFiles', label: 'Files and systems touched', value: plannedFiles, set: setPlannedFiles },
    { id: 'proofTests', label: 'Tests that prove the change', value: proofTests, set: setProofTests },
    { id: 'guardrails', label: 'Guardrails', value: buildGuardrails, options: guardrailOptions, multiple: true, set: (next: string[]) => toggleTo(buildGuardrails, next, toggleBuildGuardrail) },
  ]);

  const continueToArchitecture = async () => {
    if (!buildPlan.trim() || !plannedFiles.trim() || !proofTests.trim()) return;
    useDarkFactoryStore.getState().setCurrentStep(4);
    if (await saveDarkFactoryWorkspace()) router.push('/software-ai-factory/architecture');
  };

  return (
    <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <DarkFactoryPersistence />
      <header className="border-b border-[#2A2A2A] bg-black px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4">
          <div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">AI Software Factory</p><p className="mt-1 font-[family-name:var(--font-heading)] text-[17px] font-semibold">Build · Accepted plan</p></div>
          <Link href="/software-ai-factory" className="rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold">Overview</Link>
        </div>
      </header>
      <nav aria-label="AI Software Factory journey steps" className="border-b border-[var(--color-border)] bg-white px-5 py-3 sm:px-8">
        <ol className="mx-auto flex max-w-[1240px] gap-2 overflow-x-auto">{steps.map((step, index) => <li key={step} className="flex flex-1 max-sm:flex-none sm:min-w-[145px] items-center gap-2"><span className={`flex h-6 w-6 items-center justify-center rounded-full font-[family-name:var(--font-mono)] text-[9px] font-bold ${index < 3 ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] text-[var(--color-text-muted)]'}`}>{index < 2 ? '✓' : String(index + 1).padStart(2, '0')}</span><span className={`text-[10px] font-semibold ${index === 2 ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)] max-sm:sr-only'}`}>{step}</span></li>)}</ol>
      </nav>
      <section className="mx-auto max-w-[1240px] px-5 py-9 sm:px-8">
        <p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Stage 3 of 6 · Build</p>
        <h1 className="mt-2 max-w-[760px] font-[family-name:var(--font-heading)] text-[34px] font-semibold tracking-[-0.04em]">Build from an accepted plan</h1>
        <p className="mt-3 max-w-[760px] text-sm leading-6 text-[var(--color-text-secondary)]">Before implementation, establish the build plan, the files and tests it will touch, and the guardrails that enforce non-negotiable policy.</p>
        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <Card className="border-[var(--color-border)] bg-white py-0">
              <CardHeader className="border-b border-[var(--color-border)] px-6 py-5"><div><CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">Required artifact · plan.md</CardDescription><CardTitle className="mt-2 text-base">Implementation plan</CardTitle><CardDescription className="mt-1">Describe the order of work, the change boundaries, and the most important risk to review before code is written.</CardDescription></div></CardHeader>
              <CardContent className="px-6 py-6"><label className="grid grid-cols-1 gap-2 text-xs font-semibold">Plan<textarea required value={buildPlan} onChange={(event) => setBuildPlan(event.target.value)} rows={6} placeholder="Example: 1. Add the status endpoint. 2. Reuse the existing authorization policy. 3. Add the client state. 4. Run the regression suite." className="resize-y rounded-lg border border-[var(--color-input)] bg-white px-3.5 py-3 text-sm font-normal leading-6 placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-3 focus:ring-[rgba(var(--color-signal-rgb),0.12)]" /></label></CardContent>
            </Card>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Card className="border-[var(--color-border)] bg-white py-0"><CardHeader className="border-b border-[var(--color-border)] px-6 py-5 max-sm:flex-col max-sm:items-start"><CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">Change boundary</CardDescription><CardTitle className="mt-2 text-base">Files and systems touched</CardTitle></CardHeader><CardContent className="px-6 py-6"><textarea required value={plannedFiles} onChange={(event) => setPlannedFiles(event.target.value)} rows={5} placeholder="Example: src/app/status/route.ts, src/components/StatusCard.tsx, API contract, release notes" className="w-full resize-y rounded-lg border border-[var(--color-input)] bg-white px-3.5 py-3 text-sm leading-6 placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-3 focus:ring-[rgba(var(--color-signal-rgb),0.12)]" /></CardContent></Card>
              <Card className="border-[var(--color-border)] bg-white py-0"><CardHeader className="border-b border-[var(--color-border)] px-6 py-5 max-sm:flex-col max-sm:items-start"><CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">Proof</CardDescription><CardTitle className="mt-2 text-base">Tests that prove the change</CardTitle></CardHeader><CardContent className="px-6 py-6"><textarea required value={proofTests} onChange={(event) => setProofTests(event.target.value)} rows={5} placeholder="Example: Unit test for authorization; integration test for status; browser check for the loading state" className="w-full resize-y rounded-lg border border-[var(--color-input)] bg-white px-3.5 py-3 text-sm leading-6 placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-3 focus:ring-[rgba(var(--color-signal-rgb),0.12)]" /></CardContent></Card>
            </div>
          </div>
          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <Card className="border-[rgba(var(--color-signal-rgb),0.25)] bg-white"><CardHeader className="px-5 max-sm:flex-col max-sm:items-start"><CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">Guardrails</CardDescription><CardTitle className="mt-2 text-base">What must always hold?</CardTitle><CardDescription className="mt-1">Skills advise. Guardrails enforce the policies that cannot be bypassed.</CardDescription></CardHeader><CardContent className="space-y-2 px-5">{guardrailOptions.map((guardrail) => { const selected = buildGuardrails.includes(guardrail); return <button key={guardrail} type="button" onClick={() => toggleBuildGuardrail(guardrail)} aria-pressed={selected} className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition ${selected ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]' : 'border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:border-[rgba(var(--color-signal-rgb),0.35)]'}`}>{selected ? '✓ ' : ''}{guardrail}</button>; })}</CardContent></Card>
            <Card className="border-[var(--color-border)] bg-[#171719] text-white"><CardContent className="px-5 py-5"><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-light)]">Definition of ready</p><p className="mt-2 text-xs leading-5 text-[#D3D3D7]">A human accepts the plan before implementation starts. The plan, tests, and guardrails become the evidence used in review.</p></CardContent></Card>
          </aside>
        </div>
        <ArtifactHandoff stage={3} />
        <div className="mt-7 flex flex-col gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/software-ai-factory/pilots" className="rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-sm font-semibold">← Back to design</Link>
          <div className="flex flex-col gap-2 sm:items-end"><span className="text-[10px] text-[var(--color-text-muted)]">Save status: {persistenceStatus}</span><button type="button" onClick={() => void continueToArchitecture()} disabled={persistenceStatus === 'saving' || !buildPlan.trim() || !plannedFiles.trim() || !proofTests.trim()} className="rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45">Accept plan · Next step →</button></div>
        </div>
      </section>
      <DarkFactoryCopilot />
    </main>
  );
}
