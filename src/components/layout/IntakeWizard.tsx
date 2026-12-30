// SPDX-License-Identifier: Apache-2.0
// Collects business context and assumptions, then requests a portfolio.
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useAdvisorStore } from '@/store/advisor-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { useAssumptionFields } from '@/store/assumption-fields';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { SharedKeyNotice } from '@/components/layout/SharedKeyNotice';
import { AMBITION_OPTIONS, CONFIDENCE_OPTIONS, INDUSTRIES } from '@/data';
import type { AdvisorResponse, CaseScope, FinancialAssumptions } from '@/types';
import { HybridChoiceField, AUTOMATION_OPTIONS, OUTCOME_OPTIONS, CONSTRAINT_OPTIONS } from './HybridChoiceField';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { RetrievedMemoryInsights } from '@/components/tabs/RetrievedMemoryInsights';

const SCOPE_OPTIONS: CaseScope[] = ['Whole organization', 'Single team'];

function PillButton({
  active,
  children,
  onClick,
  className = '',
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border rounded-full font-medium cursor-pointer transition-colors ${
        active
          ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
          : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-secondary)] hover:border-[var(--color-border)] hover:text-[var(--color-text-primary)]'
      } ${className}`}
    >
      {children}
    </button>
  );
}

function SquareChoice({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 min-w-0 border rounded-[10px] px-2 py-[11px] text-[12.5px] font-medium cursor-pointer transition-colors ${
        active
          ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
          : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text-secondary)] hover:border-[var(--color-border)] hover:text-[var(--color-text-primary)]'
      }`}
    >
      {children}
    </button>
  );
}

function SliderField({
  label,
  valueLabel,
  value,
  min,
  max,
  step,
  field,
}: {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  field: keyof Pick<FinancialAssumptions, 'revenue' | 'ftes' | 'loadedCost'>;
}) {
  const updateAssumptions = useAdvisorStore((s) => s.updateAssumptions);

  return (
    <label className="block min-w-0">
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-[family-name:var(--font-heading)] font-semibold text-sm text-[var(--color-text-primary)]">
          {label}
        </span>
        <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[var(--color-primary)]">
          {valueLabel}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => updateAssumptions({ [field]: +event.target.value } as Partial<FinancialAssumptions>)}
        className="mt-3.5 w-full"
      />
    </label>
  );
}

export function IntakeWizard({ onComplete }: { onComplete?: () => void } = {}) {
  const { provider, modelId, credential, endpoint, region, loaded: settingsLoaded, openSettings } = useModelSettingsStore();
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [researching, setResearching] = useState(false);
  const [researchError, setResearchError] = useState('');
  const [researchSources, setResearchSources] = useState<Array<{ title: string; url: string }>>([]);
  const {
    intakeStep,
    orgName,
    industry,
    scope,
    currency,
    assumptions,
    automateText,
    goalsText,
    constraintText,
    setOrgName,
    setIndustry,
    setScope,
    updateAssumptions,
    setAutomateText,
    setGoalsText,
    setConstraintText,
    setIntakeStep,
    buildAdvisor,
    organizationContext,
    setOrganizationContext,
    workspaceId,
    desiredUseCaseCount,
    setDesiredUseCaseCount,
    startRecommendation,
    completeRecommendation,
    failRecommendation,
    inputsBeforeEdit,
    cancelEditInputs,
  } = useAdvisorStore();
  const root = useRef<HTMLDivElement>(null);

  // After "Edit inputs", Escape first puts changed values back, and with nothing changed returns to the workspace.
  const canCancel = Boolean(inputsBeforeEdit) && !generating && !researching;
  useEffect(() => {
    if (!canCancel) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as Element | null;
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || useModelSettingsStore.getState().open) return;
      // The assistant has its own Escape, and on a dropdown it only closes the dropdown.
      if (target instanceof HTMLSelectElement || (target !== document.body && !root.current?.contains(target))) return;
      const state = useAdvisorStore.getState();
      const before = state.inputsBeforeEdit;
      if (!before) return;
      const changed = (Object.keys(before) as (keyof typeof before)[]).some((key) => JSON.stringify(before[key]) !== JSON.stringify(state[key]));
      if (changed) state.restoreInputs(); else state.cancelEditInputs();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [canCancel]);

  const list = (text: string) => text.split(';').map((part) => part.trim()).filter(Boolean);
  useScreenFields([
    { id: 'orgName', label: 'Organization name', value: orgName, set: setOrgName },
    { id: 'scope', label: 'Scope of this business case', value: scope, options: SCOPE_OPTIONS, set: setScope },
    { id: 'organizationContext', label: 'Organization context', value: organizationContext, set: setOrganizationContext },
    { id: 'industry', label: 'Industry', value: industry, options: INDUSTRIES, set: setIndustry },
    // The adoption ramp has no control on this screen.
    ...useAssumptionFields().filter((field) => field.id !== 'adoption'),
    { id: 'automations', label: 'What to automate', value: list(automateText), options: AUTOMATION_OPTIONS.map((item) => item.value), multiple: true, custom: true, set: (items: string[]) => setAutomateText(items.join('; ')) },
    { id: 'outcomes', label: 'Priority outcomes', value: list(goalsText), options: OUTCOME_OPTIONS.map((item) => item.value), multiple: true, custom: true, set: (items: string[]) => setGoalsText(items.join('; ')) },
    { id: 'constraints', label: 'Constraints', value: list(constraintText), options: CONSTRAINT_OPTIONS.map((item) => item.value), multiple: true, custom: true, set: (items: string[]) => setConstraintText(items.join('; ')) },
    { id: 'useCaseCount', label: 'Number of business cases', value: desiredUseCaseCount ?? 6, min: 3, max: 12, set: setDesiredUseCaseCount },
  ]);

  const generateCases = async () => {
    if (!settingsLoaded || !modelId.trim()) {
      setGenerationError('Choose a model or deployment in AI settings before generating cases.');
      openSettings();
      return;
    }
    setGenerationError('');
    setGenerating(true);
    startRecommendation();
    try {
      const response = await fetch('/api/advisor/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('recommend') },
        body: JSON.stringify({
          advisor: {
            orgName, industry, scope, currency, assumptions, desiredUseCaseCount,
            businessContext: { organizationContext, desiredAutomations: automateText, priorityOutcomes: goalsText, constraints: constraintText },
          },
          execution: { provider, modelId, credential: credential || undefined, region: region || undefined, endpoint: endpoint || undefined },
          memoryScope: workspaceId,
        }),
      });
      const body = await response.json() as AdvisorResponse;
      if (!response.ok || !body.success || !body.data) throw new Error(body.error || 'Generation failed.');
      completeRecommendation(body.data);
      (onComplete ?? buildAdvisor)();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Generation failed.';
      failRecommendation(message);
      setGenerationError(message);
    } finally {
      setGenerating(false);
    }
  };

  const researchOrganization = async () => {
    setResearching(true);
    setResearchError('');
    try {
      const response = await fetch('/api/advisor/organization-context', { method: 'POST', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('research') }, body: JSON.stringify({ organizationName: orgName }) });
      const body = await response.json() as { success?: boolean; data?: { context: string; sources: Array<{ title: string; url: string }> }; error?: string };
      if (!response.ok || !body.success || !body.data) throw new Error(body.error || 'Research failed.');
      setOrganizationContext(body.data.context);
      setResearchSources(body.data.sources);
    } catch (error) { setResearchError(error instanceof Error ? error.message : 'Research failed.'); }
    finally { setResearching(false); }
  };

  const isStepOne = intakeStep === 0;
  const stepNum = intakeStep + 1;
  const title = isStepOne ? 'Tell us about your business' : 'What are your top priorities right now?';
  const subtitle = isStepOne
    ? 'A few baseline numbers let us model revenue, cost and ROI for every agentic use case - not just describe them.'
    : 'Tell us what matters most. The more context you give, the sharper the business case and the use-case shortlist.';
  const footerNote = isStepOne
    ? 'Step 1 of 2 - Business context'
    : 'You can fine-tune every assumption live in the business case.';

  return (
    <div ref={root} className="flex-1 overflow-y-auto bg-[var(--color-card)]">
      <div className="mx-auto max-w-[920px] px-6 py-10 pb-16 sm:px-10 sm:pt-11">
        <div className="flex flex-col gap-2.5">
          <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.08em] text-[#B6B6BC]">
            Agentic AI Advisor
          </span>
        </div>

        <div className="mt-[34px] flex items-center gap-3.5">
          <span className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-label)]">
            Step {stepNum} of 2
          </span>
          <div className="h-1 w-[130px] overflow-hidden rounded-full bg-[var(--color-border-light)]">
            <div
              className="h-full rounded-full bg-[var(--color-primary)] transition-[width] duration-300"
              style={{ width: isStepOne ? '50%' : '100%' }}
            />
          </div>
        </div>

        <h1 className="mt-3.5 font-[family-name:var(--font-heading)] text-[26px] sm:text-[34px] font-semibold leading-[1.08] text-[var(--color-text-primary)]">
          {title}
        </h1>
        <p className="mt-3 max-w-[680px] text-[15px] leading-[1.55] text-[var(--color-text-secondary)]">
          {subtitle}
        </p>
        {isStepOne && <RetrievedMemoryInsights />}

        {isStepOne ? (
          <div className="mt-9 flex flex-col gap-[30px]">
            <div className="grid gap-6 md:grid-cols-2">
              <label className="block">
                <span className="mb-2.5 block font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-text-primary)]">
                  Organization name
                </span>
                <input
                  type="text"
                  value={orgName}
                  onChange={(event) => setOrgName(event.target.value)}
                  placeholder="e.g., Northwind Retail Group"
                  className="w-full rounded-[11px] border border-[var(--color-border)] bg-[var(--color-card)] px-[15px] py-[13px] text-sm text-[var(--color-text-primary)]"
                />
              </label>

              <div>
                <div className="mb-2.5 font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-text-primary)]">
                  Scope of this business case
                </div>
                <div className="flex gap-[9px]">
                  {SCOPE_OPTIONS.map((option) => (
                    <PillButton
                      key={option}
                      active={scope === option}
                      onClick={() => setScope(option)}
                      className="flex-1 px-2.5 py-3 text-[13px]"
                    >
                      {option}
                    </PillButton>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-sm font-semibold">Organization context</div><p className="mt-1 text-xs text-[var(--color-text-secondary)]">Add context yourself or research public sources with Tavily.</p></div><button type="button" onClick={() => void researchOrganization()} disabled={researching || orgName.trim().length < 2} className="rounded-full border border-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] disabled:opacity-50">{researching ? 'Researching…' : 'Research organization'}</button></div>
              <textarea value={organizationContext} onChange={(event) => setOrganizationContext(event.target.value)} rows={4} className="mt-3 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-sm" placeholder="Business model, customers, priorities, and relevant systems" />
              {researchError && <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--color-warning)] bg-[var(--color-warning-bg)] px-3 py-2.5 text-[13px] font-semibold text-[var(--color-text-primary)]">
                <span><span aria-hidden="true">⚠ </span>{researchError}{/not configured/i.test(researchError) && '. Add a Tavily API key, or type the context yourself.'}</span>
                {/not configured|api key/i.test(researchError) && <button type="button" onClick={openSettings} className="text-[var(--color-primary)] underline">Open Settings</button>}
              </div>}
              {researchSources.length > 0 && <p className="mt-2 text-xs text-[var(--color-text-secondary)]">Sources: {researchSources.map((source) => source.title).join(' · ')}</p>}
            </div>

            <div>
              <div className="mb-2.5 font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-text-primary)]">
                Industry
              </div>
              <div className="flex flex-wrap gap-[9px]">
                {INDUSTRIES.map((option) => (
                  <PillButton
                    key={option}
                    active={industry === option}
                    onClick={() => setIndustry(option)}
                    className="px-[18px] py-2.5 text-[13px]"
                  >
                    {option}
                  </PillButton>
                ))}
              </div>
              <p className="mt-2.5 text-xs text-[var(--color-text-muted)]">
                Industry seeds your capability-maturity baseline on the next screens - you can refine every layer later.
              </p>
            </div>

            <div className="border-t border-[var(--color-border-light)] pt-[26px]">
              <div className="mb-1 font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary)]">
                Financial baseline
              </div>
              <p className="mb-5 text-[13px] text-[var(--color-text-dim)]">
                These three numbers drive every figure in your business case. Use round estimates - you can fine-tune live later.
              </p>
              <div className="grid gap-6 md:grid-cols-3">
                <SliderField
                  label="Annual revenue"
                  valueLabel={`${currency}${assumptions.revenue}M`}
                  value={assumptions.revenue}
                  min={50}
                  max={5000}
                  step={50}
                  field="revenue"
                />
                <SliderField
                  label="People in scope"
                  valueLabel={String(assumptions.ftes)}
                  value={assumptions.ftes}
                  min={20}
                  max={5000}
                  step={10}
                  field="ftes"
                />
                <SliderField
                  label="Loaded cost / FTE"
                  valueLabel={`${currency}${assumptions.loadedCost}K`}
                  value={assumptions.loadedCost}
                  min={40}
                  max={260}
                  step={5}
                  field="loadedCost"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-[34px] flex flex-col gap-[26px]">
            <HybridChoiceField question="If you could automate three things with AI, what would you automate?" hint="Select any that apply, then add organization-specific workflows below." options={AUTOMATION_OPTIONS} value={automateText} onChange={setAutomateText} />
            <HybridChoiceField question="What business outcomes matter most right now?" hint="Select the outcomes that should shape the business case." options={OUTCOME_OPTIONS} value={goalsText} onChange={setGoalsText} />
            <HybridChoiceField question="Any constraints we should respect?" hint="Select every guardrail that must shape the recommended portfolio." options={CONSTRAINT_OPTIONS} value={constraintText} onChange={setConstraintText} />

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="font-[family-name:var(--font-heading)] text-sm font-semibold">Tailored AI portfolio</div><p className="mt-1 text-xs text-[var(--color-text-secondary)]">{settingsLoaded ? `Using ${provider === 'azure-openai' ? 'Azure OpenAI' : provider === 'gemini' ? 'Google Gemini' : 'OpenAI'} · ${modelId || 'choose a model'}` : 'Loading AI settings…'}</p></div><button type="button" onClick={openSettings} className="rounded-full border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)]">AI settings</button></div>
              <label className="mt-3 block max-w-[220px] text-xs">Number of business cases<input type="number" min="3" max="12" value={desiredUseCaseCount ?? 6} onChange={(event) => setDesiredUseCaseCount(Number(event.target.value))} className="mt-1 block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5" /></label>
            </div>

            <div className="grid gap-6 border-t border-[var(--color-border-light)] pt-6 md:grid-cols-2">
              <div>
                <div className="mb-1 font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-text-primary)]">
                  How ambitious should the model be?
                </div>
                <p className="mb-3 text-xs text-[var(--color-text-muted)]">
                  Scales the benefit levers applied to every use case.
                </p>
                <div className="flex gap-2">
                  {AMBITION_OPTIONS.map((option) => (
                    <SquareChoice
                      key={option}
                      active={assumptions.ambition === option}
                      onClick={() => updateAssumptions({ ambition: option })}
                    >
                      {option}
                    </SquareChoice>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-text-primary)]">
                  Confidence stance
                </div>
                <p className="mb-3 text-xs text-[var(--color-text-muted)]">
                  Risk-adjusts gross benefits before they hit the case.
                </p>
                <div className="flex gap-2">
                  {CONFIDENCE_OPTIONS.map((option) => (
                    <SquareChoice
                      key={option}
                      active={assumptions.confidence === option}
                      onClick={() => updateAssumptions({ confidence: option })}
                    >
                      {option}
                    </SquareChoice>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {!isStepOne && <SharedKeyNotice className="mt-5" />}
        {generationError && <p role="alert" className="mt-5 rounded-lg bg-[var(--color-primary-bg)] px-4 py-3 text-xs text-[var(--color-primary)]">{generationError}</p>}
        <div className="mt-[38px] flex flex-col gap-4 border-t border-[var(--color-border-light)] pt-[22px] max-sm:pb-16 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[var(--color-text-muted)]">{footerNote}{inputsBeforeEdit && <span className="mt-1 block">Press Esc to undo your changes, and again to go back.</span>}</div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {inputsBeforeEdit && <button type="button" disabled={!canCancel} onClick={cancelEditInputs} className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-[26px] py-3 font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-alt)] disabled:opacity-60">Cancel</button>}
            {isStepOne ? (
              <button
                type="button"
                onClick={() => setIntakeStep(1)}
                className="rounded-full border-0 bg-[var(--color-primary)] px-[30px] py-3 font-[family-name:var(--font-heading)] text-sm font-semibold text-white shadow-[0_6px_18px_rgba(var(--color-signal-rgb),0.28)] transition-colors hover:bg-[var(--color-signal-dark)]"
              >
                Next step →
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setIntakeStep(0)}
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] max-sm:order-last px-[26px] py-3 font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-alt)]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  disabled={generating || !settingsLoaded}
                  onClick={() => void generateCases()}
                  className="rounded-full border-0 bg-[var(--color-primary)] px-7 py-3 font-[family-name:var(--font-heading)] text-sm font-semibold text-white disabled:opacity-60"
                >
                  {generating ? 'Generating…' : 'Generate tailored cases'}
                </button>
                <button
                  type="button"
                  onClick={onComplete ?? buildAdvisor}
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-7 py-3 font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--color-text-primary)]"
                >
                  Next step with reference cases
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
