// SPDX-License-Identifier: Apache-2.0
// Stage 1 (Plan): the factory charter form and its assessment.
'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DarkFactoryPersistence, saveDarkFactoryWorkspace } from './DarkFactoryPersistence';
import { darkFactorySnapshot, useDarkFactoryStore } from '@/store/dark-factory-store';
import { useAdvisorStore } from '@/store/advisor-store';
import { WorkspacePersistence } from '@/components/layout/WorkspacePersistence';
import { useScreenFields } from '@/store/screen-fields-store';
import { toggleTo } from '@/services/screen-fields';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import type { FactoryCharterAssessment } from '@/types/dark-factory';
import { DarkFactoryCopilot } from './DarkFactoryCopilot';
import { ArtifactHandoff } from './ArtifactHandoff';
import { appPath } from '@/lib/app-path';

type AutonomyLevel = 'L3' | 'L4' | 'L5';

const autonomyOptions: Array<{ id: AutonomyLevel; title: string; detail: string; recommendation?: string }> = [
  { id: 'L3', title: 'Delegate', detail: 'Agents complete bounded tasks in parallel; humans review every change.' },
  { id: 'L4', title: 'Supervise', detail: 'Versioned specs produce asynchronous, tested PRs with independent evidence.', recommendation: 'Recommended' },
  { id: 'L5', title: 'Factory', detail: 'Selected work can promote through policy after repository-specific proof.' },
];

const scopeOptions = ['Engineering software delivery', 'Platform and infrastructure engineering', 'Software delivery and operations', 'Single product or domain pilot', 'Integration platform · checkout, order, and inventory event flows'];
const constraintOptions = ['Data residency', 'Regulatory controls', 'Private network / VPC', 'Human release approval', 'Provider restrictions', 'Cost ceiling'];

export function DarkFactoryCharterStep() {
  const router = useRouter();
  const {
    workspaceId, persistenceStatus, organizationName, outcome, sponsor, scope, autonomy, constraints: selectedConstraints,
    successMeasure, charterAssessment, memoryInsights, jevStatus, jevError, setOrganizationName, setOutcome, setSponsor,
    setScope, setAutonomy, toggleConstraint, setSuccessMeasure, setSelectedUseCase, selectedUseCase, loadIllustrativeExample, startJev, completeJev, failJev,
  } = useDarkFactoryStore();
  const { useCases, recommendationStatus } = useAdvisorStore();
  const [saved, setSaved] = useState(false);
  const contextualUseCases = (useCases.some((useCase) => useCase.discovery) ? useCases.filter((useCase) => useCase.discovery) : useCases).slice(0, 4);

  useScreenFields([
    { id: 'organizationName', label: 'Organization', value: organizationName, set: setOrganizationName },
    { id: 'outcome', label: 'Target business outcome', value: outcome, set: setOutcome },
    { id: 'sponsor', label: 'Executive sponsor', value: sponsor, set: setSponsor },
    { id: 'scope', label: 'Initial boundary', value: scope, options: scopeOptions, set: setScope },
    { id: 'autonomy', label: 'Target autonomy', value: autonomy, options: autonomyOptions.map((option) => option.id), set: setAutonomy },
    { id: 'constraints', label: 'Known constraints', value: selectedConstraints, options: constraintOptions, multiple: true, set: (next: string[]) => toggleTo(selectedConstraints, next, toggleConstraint) },
    { id: 'successMeasure', label: '90-day success measure', value: successMeasure, set: setSuccessMeasure },
  ]);

  const selectUseCase = (useCase: typeof useCases[number]) => {
    setSelectedUseCase({ title: useCase.title, department: useCase.dept, problem: useCase.problem, opportunity: useCase.opportunity, steps: useCase.steps });
    if (!outcome.trim()) setOutcome(useCase.opportunity || useCase.problem);
    if (scope === 'Engineering software delivery') setScope(`${useCase.dept} · ${useCase.title}`);
    setSaved(false);
  };

  const saveCharter = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const persisted = await saveDarkFactoryWorkspace();
    if (!persisted || !workspaceId) return;
    await fetch(appPath('/api/dark-factory/memory'), {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('memory') }, body: JSON.stringify({ workspaceId, snapshot: darkFactorySnapshot() }),
    }).catch(() => undefined);
    setSaved(true);
    useDarkFactoryStore.getState().setCurrentStep(2);
    await saveDarkFactoryWorkspace();
    router.push('/dark-factory/pilots');
  };

  const evaluateCharter = async () => {
    if (!workspaceId) { failJev('Save your workspace before asking the decision model to evaluate it.'); return; }
    startJev();
    try {
      const response = await fetch(appPath('/api/dark-factory/charter-evaluate'), {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('decision') }, body: JSON.stringify({ workspaceId, snapshot: darkFactorySnapshot() }),
      });
      const data = await response.json() as { assessment?: FactoryCharterAssessment; error?: string };
      if (!response.ok || !data.assessment) throw new Error(data.error || 'The decision model could not evaluate the charter');
      completeJev(data.assessment);
      await saveDarkFactoryWorkspace();
    } catch (error) {
      failJev(error instanceof Error ? error.message : 'The decision model could not evaluate the charter');
    }
  };

  return (
    <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <DarkFactoryPersistence />
      {/* Loads the advisor's use cases when this page is opened directly. */}
      <WorkspacePersistence readOnly />
      <header className="border-b border-[#2A2A2A] bg-black px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">AI Software Factory · Guided Journey</p>
            <p className="mt-1 font-[family-name:var(--font-heading)] text-[17px] font-semibold">Plan · Intent</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dark-factory" className="rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold text-white transition hover:border-white hover:bg-white/10">Overview</Link>
            <Link href="/" className="rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold text-white transition hover:border-white hover:bg-white/10">Dashboard</Link>
          </div>
        </div>
      </header>

      <nav aria-label="AI Software Factory journey steps" className="border-b border-[var(--color-border)] bg-white px-5 py-3 sm:px-8">
        <ol className="mx-auto flex max-w-[1240px] items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {['Plan', 'Design', 'Build', 'Test', 'Deploy', 'Maintain'].map((step, index) => (
            <li key={step} className="flex min-w-[145px] flex-1 items-center gap-2">
              <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full font-[family-name:var(--font-mono)] text-[9px] font-bold ${index === 0 ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] text-[var(--color-text-muted)]'}`}>{String(index + 1).padStart(2, '0')}</span>
              <span className={`text-[10px] font-semibold ${index === 0 ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]'}`}>{step}</span>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mx-auto grid grid-cols-1 max-w-[1240px] gap-7 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form onSubmit={saveCharter} className="space-y-6">
          <div className="max-w-[760px]">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Stage 1 of 6 · Plan</p>
            <h1 className="mt-2 font-[family-name:var(--font-heading)] text-[32px] font-semibold tracking-[-0.04em] sm:text-[40px]">Capture a shared intent</h1>
            <p className="mt-3 text-sm leading-6 text-[var(--color-text-secondary)]">Record the problem, desired outcome, constraints, and accountable owner in a human-readable artifact that the next stage can act on.</p>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-[#D8D5F0] bg-[#F8F7FF] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[#51469A]">Illustrative scenario</p><p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">Load a fully detailed Northstar Commerce integration-reliability example to see every artifact and handoff populated.</p></div>
            <button type="button" onClick={() => { loadIllustrativeExample(); setSaved(false); }} className="flex-none rounded-full border border-[#6558B5] bg-white px-4 py-2 text-xs font-semibold text-[#51469A] transition hover:bg-[#F0EEFF]">Load complete example</button>
          </div>

          <Card className="border-[rgba(var(--color-signal-rgb),0.25)] bg-white py-0">
            <CardHeader className="border-b border-[var(--color-border)] px-6 py-5">
              <div>
                <CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">Context from the advisor</CardDescription>
                <CardTitle className="mt-2 text-base">Start with a generated use case</CardTitle>
                <CardDescription className="mt-1">Choose a business opportunity to ground the intent. Its problem, opportunity, and delivery steps travel into the later Markdown artifacts.</CardDescription>
              </div>
              <Link href="/" className="shrink-0 whitespace-nowrap rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">{recommendationStatus === 'ready' ? 'Refresh in Advisor' : 'Generate use cases in Advisor'} →</Link>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 px-6 py-6 md:grid-cols-2">
              {contextualUseCases.map((useCase) => {
                const selected = selectedUseCase?.title === useCase.title;
                return <button key={useCase.title} type="button" onClick={() => selectUseCase(useCase)} aria-pressed={selected} className={`rounded-xl border p-4 text-left transition ${selected ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] shadow-[0_0_0_2px_rgba(var(--color-signal-rgb),0.08)]' : 'border-[var(--color-border)] bg-white hover:border-[rgba(var(--color-signal-rgb),0.35)]'}`}><span className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">{useCase.dept}</span><strong className="mt-2 block font-[family-name:var(--font-heading)] text-sm">{useCase.title}</strong><span className="mt-2 block text-xs leading-5 text-[var(--color-text-secondary)]">{useCase.opportunity}</span>{selected && <span className="mt-3 inline-block rounded-full bg-white px-2 py-1 font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">Used in intent.md</span>}</button>;
              })}
            </CardContent>
          </Card>

          <Card className="border-[var(--color-border)] bg-white py-0">
            <CardHeader className="border-b border-[var(--color-border)] px-6 py-5">
              <div>
                <CardTitle className="text-base">Intent</CardTitle>
                <CardDescription className="mt-1">Describe the problem and the outcome this work should achieve.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-5 px-6 py-6 sm:grid-cols-2">
              <label className="grid grid-cols-1 gap-2 text-xs font-semibold text-[var(--color-text-primary)] sm:col-span-2">
                Organization
                <input required type="text" value={organizationName} onChange={(event) => { setOrganizationName(event.target.value); setSaved(false); }} placeholder="Organization name" className="h-11 rounded-lg border border-[var(--color-input)] bg-white px-3.5 text-sm font-normal placeholder:text-[var(--color-text-muted)]" />
              </label>
              <label className="grid grid-cols-1 gap-2 text-xs font-semibold text-[var(--color-text-primary)] sm:col-span-2">
                Target business outcome
                <textarea required value={outcome} onChange={(event) => { setOutcome(event.target.value); setSaved(false); }} rows={3} placeholder="Example: Reduce lead time for safe, production-ready changes while maintaining quality and control." className="resize-y rounded-lg border border-[var(--color-input)] bg-white px-3.5 py-3 text-sm font-normal leading-6 placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-3 focus:ring-[rgba(var(--color-signal-rgb),0.12)]" />
              </label>
              <label className="grid grid-cols-1 gap-2 text-xs font-semibold text-[var(--color-text-primary)]">
                Executive sponsor
                <input type="text" value={sponsor} onChange={(event) => { setSponsor(event.target.value); setSaved(false); }} placeholder="Name or accountable role" className="h-11 rounded-lg border border-[var(--color-input)] bg-white px-3.5 text-sm font-normal placeholder:text-[var(--color-text-muted)]" />
              </label>
              <label className="grid grid-cols-1 gap-2 text-xs font-semibold text-[var(--color-text-primary)]">
                Initial boundary
                <select value={scope} onChange={(event) => { setScope(event.target.value); setSaved(false); }} className="h-11 rounded-lg border border-[var(--color-input)] bg-white px-3.5 text-sm font-normal focus:border-[var(--color-primary)] focus:outline-none focus:ring-3 focus:ring-[rgba(var(--color-signal-rgb),0.12)]">
                  {scopeOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
            </CardContent>
          </Card>

          <ArtifactHandoff stage={1} />

          <Card className="border-[var(--color-border)] bg-white py-0">
            <CardHeader className="border-b border-[var(--color-border)] px-6 py-5">
              <div>
                <CardTitle className="text-base">Target autonomy</CardTitle>
                <CardDescription className="mt-1">Choose the target posture for the first 90 days. Autonomy is still limited by risk tier.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 px-6 py-6 md:grid-cols-3">
              {autonomyOptions.map((option) => {
                const selected = autonomy === option.id;
                return (
                  <button key={option.id} type="button" onClick={() => { setAutonomy(option.id); setSaved(false); }} aria-pressed={selected} className={`rounded-xl border p-4 text-left transition ${selected ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] shadow-[0_0_0_2px_rgba(var(--color-signal-rgb),0.08)]' : 'border-[var(--color-border)] bg-white hover:border-[rgba(var(--color-signal-rgb),0.35)]'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">{option.id}</span>
                      {option.recommendation && <span className="rounded-full bg-white px-2 py-1 font-[family-name:var(--font-mono)] text-[8px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary)]">{option.recommendation}</span>}
                    </div>
                    <strong className="mt-3 block font-[family-name:var(--font-heading)] text-sm">{option.title}</strong>
                    <span className="mt-2 block text-[11px] leading-5 text-[var(--color-text-secondary)]">{option.detail}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-[var(--color-border)] bg-white py-0">
            <CardHeader className="border-b border-[var(--color-border)] px-6 py-5">
              <div>
                <CardTitle className="text-base">Constraints and success</CardTitle>
                <CardDescription className="mt-1">Record the non-negotiable boundaries and the outcome that earns the next investment.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="px-6 py-6">
              <fieldset>
                <legend className="text-xs font-semibold">Known constraints</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {constraintOptions.map((constraint) => {
                    const selected = selectedConstraints.includes(constraint);
                    return <button key={constraint} type="button" onClick={() => { toggleConstraint(constraint); setSaved(false); }} aria-pressed={selected} className={`rounded-full border px-3.5 py-2 text-[11px] font-semibold transition ${selected ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]' : 'border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:border-[rgba(var(--color-signal-rgb),0.35)]'}`}>{selected ? '✓ ' : ''}{constraint}</button>;
                  })}
                </div>
              </fieldset>
              <label className="mt-6 grid grid-cols-1 gap-2 text-xs font-semibold">
                90-day success measure
                <textarea value={successMeasure} onChange={(event) => { setSuccessMeasure(event.target.value); setSaved(false); }} rows={3} placeholder="Example: Quality is non-inferior, lead time improves by 25%, and human minutes per accepted outcome decline." className="resize-y rounded-lg border border-[var(--color-input)] bg-white px-3.5 py-3 text-sm font-normal leading-6 placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-3 focus:ring-[rgba(var(--color-signal-rgb),0.12)]" />
              </label>
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/dark-factory" className="rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-center text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">← Back to overview</Link>
            <div className="flex flex-col gap-2 sm:items-end">
              <span className="text-[10px] text-[var(--color-text-muted)]">Save status: {persistenceStatus}</span>
              <button type="submit" disabled={!workspaceId || persistenceStatus === 'saving'} className="rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white shadow-[0_5px_16px_rgba(var(--color-signal-rgb),0.2)] transition hover:bg-[var(--color-signal-dark)] disabled:cursor-not-allowed disabled:opacity-50">Next step →</button>
            </div>
          </div>
          {saved && <div role="status" className="rounded-xl border border-[var(--color-success)]/20 bg-[var(--color-success-bg)] px-4 py-3 text-sm font-medium text-[var(--color-success)]">Intent saved.</div>}
        </form>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card className="border-[rgba(var(--color-signal-rgb),0.25)] bg-white">
            <CardHeader className="px-5">
              <div>
                <CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">Plan output</CardDescription>
                <CardTitle className="mt-2 text-base">A decision-ready intent</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="px-5">
              <ul className="space-y-3 text-xs leading-5 text-[var(--color-text-secondary)]">
                <li>• Named problem and desired outcome</li>
                <li>• Accountable owner and affected scope</li>
                <li>• Explicit constraints and open questions</li>
                <li>• A success measure for the next decision</li>
              </ul>
            </CardContent>
          </Card>
          <Card className="border-[var(--color-border)] bg-[#171719] text-white">
            <CardHeader className="px-5">
              <CardTitle className="text-sm text-white">Default guardrail</CardTitle>
            </CardHeader>
            <CardContent className="px-5">
              <p className="text-xs leading-5 text-[#D3D3D7]">Start at supervised Level 4. Earn Level 5 only per repository and risk tier after repeatable, independently evaluated outcomes.</p>
            </CardContent>
          </Card>
          <Card className="border-[#D8D5F0] bg-[#F8F7FF]">
            <CardHeader className="px-5">
              <div>
              <CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[#6558B5]">Decision-model support</CardDescription>
                <CardTitle className="mt-2 text-sm">Pressure-test this charter</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="px-5">
              <p className="text-xs leading-5 text-[var(--color-text-secondary)]">The configured decision model evaluates autonomy, clarity, readiness, and missing evidence. Without it, a deterministic charter checklist remains available. Your entered facts remain authoritative.</p>
              {charterAssessment && <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-white p-3"><span className="block text-[9px] uppercase text-[var(--color-text-muted)]">Recommended</span><strong className="mt-1 block text-sm">{charterAssessment.recommendedAutonomy}</strong></div>
                <div className="rounded-lg bg-white p-3"><span className="block text-[9px] uppercase text-[var(--color-text-muted)]">Pilot readiness</span><strong className="mt-1 block text-sm">{Math.round(charterAssessment.pilotReadiness * 100)}%</strong></div>
              </div>}
              {charterAssessment?.actions.length ? <ul className="mt-3 space-y-1 text-[11px] leading-5 text-[var(--color-text-secondary)]">{charterAssessment.actions.map((action) => <li key={action}>• {action}</li>)}</ul> : null}
              {jevError && <p className="mt-3 text-[11px] leading-5 text-[var(--color-primary)]">{jevError}</p>}
              <button type="button" disabled={jevStatus === 'evaluating' || !workspaceId || !outcome.trim()} onClick={() => void evaluateCharter()} className="mt-4 w-full rounded-lg border border-[#6558B5] bg-white px-3 py-2.5 text-xs font-semibold text-[#51469A] transition hover:bg-[#F0EEFF] disabled:cursor-not-allowed disabled:opacity-50">{jevStatus === 'evaluating' ? 'Decision model is evaluating…' : charterAssessment ? 'Refresh charter assessment' : 'Evaluate charter'}</button>
            </CardContent>
          </Card>
          {memoryInsights.length > 0 && <Card className="border-[var(--color-border)] bg-white">
            <CardHeader className="px-5"><CardTitle className="text-sm">Factory memory</CardTitle></CardHeader>
            <CardContent className="space-y-2 px-5">{memoryInsights.slice(0, 3).map((insight) => <p key={insight.id} className="rounded-lg bg-[var(--color-surface)] p-2.5 text-[11px] leading-5 text-[var(--color-text-secondary)]">{insight.text}</p>)}</CardContent>
          </Card>}
        </aside>
      </div>
      <DarkFactoryCopilot />
    </main>
  );
}
