// SPDX-License-Identifier: Apache-2.0
// Preview of the Markdown artifact each factory stage hands to the next.
'use client';

import { useState } from 'react';
import { useDarkFactoryStore } from '@/store/dark-factory-store';

type Stage = 1 | 2 | 3 | 4 | 5 | 6;

const stageNames = ['Plan', 'Design', 'Build', 'Test', 'Deploy', 'Maintain'];

export function ArtifactHandoff({ stage }: { stage: Stage }) {
  const [activeArtifact, setActiveArtifact] = useState<Stage>(stage);
  const { organizationName, outcome, sponsor, scope, constraints, successMeasure, pilotCandidates, buildPlan, plannedFiles, proofTests, buildGuardrails, selectedUseCase } = useDarkFactoryStore();
  const selectedWork = pilotCandidates.filter((candidate) => candidate.selected).map((candidate) => candidate.title).join(', ') || 'Selected work areas';
  const intentExcerpt = `# Intent: ${selectedUseCase?.title || organizationName || 'Your organization'}\n\n## Source use case\n${selectedUseCase ? `${selectedUseCase.title} · ${selectedUseCase.department}` : 'Select a generated use case to ground this intent.'}\n\n## Problem and desired outcome\n${outcome || selectedUseCase?.opportunity || 'Define the desired outcome'}\n\n## Accountable owner\n${sponsor || 'Name an accountable owner'}\n\n## Scope\n${scope || 'Define the affected scope'}\n\n## Constraints\n${constraints.map((constraint) => `- ${constraint}`).join('\n') || '- Record constraints'}\n\n## Success measure\n${successMeasure || 'Define how this outcome will be proven'}`;
  const specExcerpt = `# Specification\n\n## Source use case\n${selectedUseCase?.title || 'Use case not selected'}\n\n## Design scope\n${selectedWork}\n\n## Source intent\nintent.md\n\n## Policy constraints\n${constraints.map((constraint) => `- ${constraint}`).join('\n') || '- Carry forward constraints from intent.md'}\n\n## Delivery steps\n${selectedUseCase?.steps.map((step, index) => `${index + 1}. ${step}`).join('\n') || '1. Confirm interfaces, dependencies, and acceptance criteria before Build.'}`;
  const planExcerpt = `# Plan\n\n## Implementation order\n${buildPlan || 'Describe the order of work'}\n\n## Files and systems\n${plannedFiles || 'Name the files and systems'}\n\n## Proof tests\n${proofTests || 'Name the tests that prove the change'}\n\n## Guardrails\n${buildGuardrails.map((guardrail) => `- ${guardrail}`).join('\n') || '- Record non-negotiable policy'}`;
  const testExcerpt = `# Evidence\n\n## Source plan\nplan.md\n\n## Checks\n${proofTests || 'Record tests, build output, and a visual check'}\n\n## Acceptance criteria\n- All required automated checks pass.\n- The change stays within the accepted file boundary.\n- A browser or screenshot check confirms the user-facing behavior.\n\n## Result\nPending execution. The reviewer receives the literal test, build, and visual-check output.`;
  const releaseExcerpt = `# Release record\n\n## Change\n${selectedUseCase?.title || 'Approved change'}\n\n## Inputs reviewed\n- spec.md\n- plan.md\n- evidence.md\n\n## Review passes\n- Behavior: change matches the stated intent and acceptance criteria.\n- Security: no secrets, permission expansion, or unapproved network access.\n- Compliance: constraints and guardrails remain satisfied.\n\n## Approval\nNamed release owner approval is required before production.`;
  const incidentExcerpt = `# Incident intent\n\n## Trigger\nA deterministic control band is breached for ${selectedUseCase?.title || 'the released capability'}.\n\n## Evidence to collect\n- Affected release, telemetry, and deployment history\n- Diagnosis confidence and blast-radius assessment\n- Recovery or rollback evidence\n\n## Next action\nTriage the finding, decide fix / schedule / dismiss, and return the accepted work to Plan as a new intent.`;
  const artifacts: Record<Stage, { file: string; content: string }> = {
    1: { file: 'intent.md', content: intentExcerpt },
    2: { file: 'spec.md', content: specExcerpt },
    3: { file: 'plan.md', content: planExcerpt },
    4: { file: 'evidence.md', content: testExcerpt },
    5: { file: 'release-record.md', content: releaseExcerpt },
    6: { file: 'incident-intent.md', content: incidentExcerpt },
  };

  const handoffs: Record<Stage, { receives: string; receivesFile: string; produces: string; producesFile: string; excerpt: string; next: string }> = {
    1: { receives: 'A business problem, desired outcome, accountable owner, and constraints.', receivesFile: 'Human context', produces: 'A shared, reviewable intent that defines what is wanted and why.', producesFile: 'intent.md', excerpt: intentExcerpt, next: 'Design reads intent.md to create the specification.' },
    2: { receives: 'The accepted intent, including constraints and open questions.', receivesFile: 'intent.md', produces: 'A requirements and design specification with the scoped work and policy decisions.', producesFile: 'spec.md', excerpt: specExcerpt, next: 'Build reads spec.md to create the implementation plan.' },
    3: { receives: 'The approved specification and its policy constraints.', receivesFile: 'spec.md', produces: 'An accepted implementation plan, named change boundary, proof tests, and guardrails.', producesFile: 'plan.md', excerpt: planExcerpt, next: 'Test reads plan.md and the resulting diff to verify the intended behavior.' },
    4: { receives: 'The accepted plan, changed code, and the expected proof tests.', receivesFile: 'plan.md + diff', produces: 'Mechanical evidence from tests, builds, and visual checks.', producesFile: 'evidence.md', excerpt: testExcerpt, next: 'Deploy reads the evidence alongside the pull request and review findings.' },
    5: { receives: 'The pull request, policy checks, and test evidence.', receivesFile: 'PR + evidence.md', produces: 'A reviewed release record with human approval at the production gate.', producesFile: 'release-record.md', excerpt: releaseExcerpt, next: 'Maintain uses the release record and live control signals to monitor the change.' },
    6: { receives: 'The release record and deterministic production control signals.', receivesFile: 'release-record.md + telemetry', produces: 'A diagnosis, evidence, and next action when a control band is breached.', producesFile: 'incident-intent.md', excerpt: incidentExcerpt, next: 'Plan reads the incident intent as the next cycle begins.' },
  };

  const current = handoffs[stage];
  return (
    <section aria-label="Artifact handoff" className="mt-8 rounded-2xl border border-[var(--color-border)] bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Artifact handoff</p><h2 className="mt-1 font-[family-name:var(--font-heading)] text-xl font-semibold tracking-[-0.025em]">Every stage gives the next one something usable.</h2></div>
        <p className="text-xs text-[var(--color-text-muted)]">{organizationName || 'Your organization'} · {stageNames[stage - 1]}</p>
      </div>
      <div className="mt-5 grid gap-3 lg:grid-cols-[0.8fr_1.15fr_0.8fr]">
        <HandoffCard label="Receives" file={current.receivesFile} detail={current.receives} />
        <article className="rounded-xl border border-[rgba(var(--color-signal-rgb),0.28)] bg-[var(--color-primary-bg)] p-4"><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">Commits · {current.producesFile}</p><p className="mt-2 text-xs leading-5 text-[var(--color-text-secondary)]">{current.produces}</p><pre className="mt-3 overflow-x-auto rounded-lg bg-white p-3 font-[family-name:var(--font-mono)] text-[10px] leading-5 whitespace-pre-wrap text-[var(--color-text-primary)]">{current.excerpt}</pre></article>
        <HandoffCard label="Unlocks" file={stage === 6 ? 'intent.md' : handoffs[(stage + 1) as Stage].receivesFile} detail={current.next} />
      </div>
      <ol className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">{stageNames.map((name, index) => <li key={name} className={`rounded-lg border px-2 py-2 text-center font-[family-name:var(--font-mono)] text-[9px] font-bold ${index + 1 === stage ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white' : 'border-[var(--color-border)] text-[var(--color-text-muted)]'}`}>{String(index + 1).padStart(2, '0')} · {name}</li>)}</ol>
      <div className="mt-5 border-t border-[var(--color-border)] pt-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">Artifact viewer</p><p className="mt-1 text-xs text-[var(--color-text-secondary)]">Preview the committed artifacts available at this point in the lifecycle.</p></div><span className="text-[10px] text-[var(--color-text-muted)]">Rendered from journey inputs</span></div>
        <div className="mt-3 flex flex-wrap gap-2">{(Object.keys(artifacts) as unknown as Stage[]).filter((artifactStage) => artifactStage <= stage).map((artifactStage) => <button key={artifactStage} type="button" onClick={() => setActiveArtifact(artifactStage)} aria-pressed={activeArtifact === artifactStage} className={`rounded-full border px-3 py-2 font-[family-name:var(--font-mono)] text-[10px] font-bold transition ${activeArtifact === artifactStage ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white' : 'border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'}`}>View {artifacts[artifactStage].file}</button>)}</div>
        <pre className="mt-3 max-h-[360px] overflow-auto rounded-xl bg-[#171719] p-4 font-[family-name:var(--font-mono)] text-[11px] leading-5 whitespace-pre-wrap text-[#F5F5F5]">{artifacts[activeArtifact].content}</pre>
      </div>
    </section>
  );
}

function HandoffCard({ label, file, detail }: { label: string; file: string; detail: string }) {
  return <article className="rounded-xl bg-[var(--color-surface)] p-4"><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">{label}</p><p className="mt-2 text-xs font-semibold text-[var(--color-text-primary)]">{file}</p><p className="mt-2 text-xs leading-5 text-[var(--color-text-secondary)]">{detail}</p></article>;
}
