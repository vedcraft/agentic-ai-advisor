// SPDX-License-Identifier: Apache-2.0
// Intake field combining preset choices with free text; also holds the preset options.
'use client';

type Choice = { label: string; value: string; description: string };

export const AUTOMATION_OPTIONS: Choice[] = [
  { label: 'Customer support', value: 'Resolve Tier-1 customer support requests', description: 'Classify, answer, and escalate service requests.' },
  { label: 'Finance operations', value: 'Investigate and resolve invoice exceptions', description: 'Reconcile invoices, policies, and approvals.' },
  { label: 'Contract review', value: 'Perform first-pass contract review', description: 'Identify clauses, risks, and missing information.' },
  { label: 'Employee service', value: 'Answer employee questions and complete HR requests', description: 'Handle common policy and people workflows.' },
  { label: 'IT operations', value: 'Triage and remediate IT incidents', description: 'Investigate alerts and execute bounded fixes.' },
  { label: 'Sales enablement', value: 'Research accounts and prepare sales follow-ups', description: 'Summarize signals and recommend next actions.' },
];

export const OUTCOME_OPTIONS: Choice[] = [
  { label: 'Reduce cost', value: 'Protect margin and reduce operating cost', description: 'Lower effort and cost per transaction.' },
  { label: 'Free capacity', value: 'Free capacity for higher-value work', description: 'Redirect time toward judgment-heavy work.' },
  { label: 'Faster cycles', value: 'Reduce cycle time and improve throughput', description: 'Complete work and decisions more quickly.' },
  { label: 'Grow revenue', value: 'Increase conversion, retention, and revenue', description: 'Improve commercial performance and growth.' },
  { label: 'Better experience', value: 'Improve customer and employee experience', description: 'Deliver faster, more consistent service.' },
  { label: 'Reduce risk', value: 'Reduce compliance and operational risk', description: 'Improve controls, consistency, and auditability.' },
];

export const CONSTRAINT_OPTIONS: Choice[] = [
  { label: 'Human approval', value: 'Require human approval for consequential actions', description: 'Keep accountable people in the decision loop.' },
  { label: 'Auditability', value: 'Maintain complete audit trails and explainability', description: 'Record evidence, decisions, and actions.' },
  { label: 'Data residency', value: 'Keep data within required geographic boundaries', description: 'Respect locality and sovereignty requirements.' },
  { label: 'Sensitive data', value: 'Protect sensitive customer, employee, and company data', description: 'Apply privacy and access controls.' },
  { label: 'Existing platforms', value: 'Work within existing cloud and enterprise platforms', description: 'Prefer the current technology estate.' },
  { label: 'Limited change capacity', value: 'Minimize workflow disruption and adoption effort', description: 'Favor incremental, easy-to-adopt changes.' },
];

export function HybridChoiceField({ question, hint, options, value, onChange }: { question: string; hint: string; options: Choice[]; value: string; onChange: (value: string) => void }) {
  const parts = value.split(';').map((part) => part.trim()).filter(Boolean);
  const optionValues = new Set(options.map((item) => item.value));
  const selected = parts.filter((part) => optionValues.has(part));
  const other = parts.filter((part) => !optionValues.has(part)).join('; ');
  const combine = (choices: string[], detail: string) => [...choices, detail.trim()].filter(Boolean).join('; ');

  return <section><h2 className="font-[family-name:var(--font-heading)] text-[15px] font-semibold text-[var(--color-text-primary)]">{question}</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">{hint}</p><div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">{options.map((option) => {
    const active = selected.includes(option.value);
    return <button key={option.value} type="button" aria-pressed={active} onClick={() => onChange(combine(active ? selected.filter((item) => item !== option.value) : [...selected, option.value], other))} className={`min-h-[92px] rounded-xl border p-3.5 text-left transition-all ${active ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] shadow-[0_0_0_1px_var(--color-primary)]' : 'border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-primary)]'}`}><span className="flex items-start justify-between gap-3"><span className="font-[family-name:var(--font-heading)] text-[12.5px] font-semibold">{option.label}</span><span className={`flex h-[18px] w-[18px] flex-none items-center justify-center rounded-[5px] border text-[11px] font-bold ${active ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white' : 'border-[var(--color-border)] text-transparent'}`}>✓</span></span><span className="mt-1.5 block text-[10.5px] leading-[1.4] text-[var(--color-text-dim)]">{option.description}</span></button>;
  })}</div><label className="mt-3 block"><span className="mb-1.5 block text-xs font-medium text-[var(--color-text-secondary)]">Other or more detail</span><textarea value={other} onChange={(event) => onChange(combine(selected, event.target.value))} className="min-h-[70px] w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm" /></label></section>;
}
