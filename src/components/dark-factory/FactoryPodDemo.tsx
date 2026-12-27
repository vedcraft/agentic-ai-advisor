// SPDX-License-Identifier: Apache-2.0
// Demonstration of agent PODs: org units, personas and task runs, kept in browser storage.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { appPath } from '@/lib/app-path';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { SharedKeyNotice } from '@/components/layout/SharedKeyNotice';
import { DarkFactoryCopilot } from './DarkFactoryCopilot';
import { DarkFactoryPersistence } from './DarkFactoryPersistence';
import { useScreenFields } from '@/store/screen-fields-store';

type Persona = { id: string; name: string; role: string; department: string; mission: string };
type OrgUnit = { id: string; name: string; parentId: string | null };
type Run = { step: number; output: string; harness: 'claude' | 'codex' };
type Pod = { id: string; name: string; orgUnitId: string; useCase: string; goal: string; personaIds: string[]; harness: 'claude' | 'codex'; runs: Run[] };
type DemoState = { units: OrgUnit[]; personas: Persona[]; pods: Pod[]; selectedPodId: string };

const seedPersonas: Persona[] = [
  { id: 'ba', name: 'Business Analyst', role: 'Business Analyst', department: 'Product', mission: 'Translate the business need into clear requirements and acceptance criteria.' },
  { id: 'pm', name: 'Product Manager', role: 'PM', department: 'Product', mission: 'Prioritize scope, define outcomes, and approve the release decision.' },
  { id: 'architect', name: 'Solution Architect', role: 'Architect', department: 'Engineering', mission: 'Design service boundaries, data flows, and integration decisions.' },
  { id: 'frontend', name: 'Frontend Developer', role: 'Front end developer', department: 'Engineering', mission: 'Specify the user interface and accessible client interactions.' },
  { id: 'backend', name: 'Backend Developer', role: 'Backend developer', department: 'Engineering', mission: 'Specify APIs, persistence, integration, and verification.' },
  { id: 'security', name: 'Security Reviewer', role: 'Security reviewer', department: 'Engineering', mission: 'Review data handling, access controls, and release risks.' },
];
const seed: DemoState = {
  units: [
    { id: 'acme', name: 'Example organization', parentId: null },
    { id: 'platform', name: 'Platform Services', parentId: 'acme' },
    { id: 'product', name: 'Product Delivery', parentId: 'acme' },
    { id: 'regulated', name: 'Regulated Workloads', parentId: 'product' },
    { id: 'client', name: 'Client Delivery', parentId: 'acme' },
  ],
  personas: seedPersonas,
  pods: [{ id: 'regulated-pod', name: 'Regulated onboarding POD', orgUnitId: 'regulated', useCase: 'Launch a regulated client onboarding portal', goal: 'Let clients submit onboarding information securely, track review status, and receive a clear decision while maintaining an audit trail.', personaIds: seedPersonas.map((persona) => persona.id), harness: 'claude', runs: [] }],
  selectedPodId: 'regulated-pod',
};

const stages = [
  { role: 'Business Analyst', title: 'Discover the need', task: 'Write user journeys, functional requirements, and measurable acceptance criteria for the onboarding portal.' },
  { role: 'PM', title: 'Set product scope', task: 'Prioritize an MVP, define success metrics, and identify decisions requiring human approval.' },
  { role: 'Architect', title: 'Design the system', task: 'Define the system components, data flow, integration boundaries, and architecture decisions.' },
  { role: 'Front end developer', title: 'Design the experience', task: 'Define portal screens, form behavior, accessibility checks, and frontend acceptance tests.' },
  { role: 'Backend developer', title: 'Design the services', task: 'Define API contracts, data model, audit events, and backend verification checks.' },
  { role: 'Security reviewer', title: 'Review controls', task: 'Threat-model the proposed solution and identify security controls, evidence, and release blockers.' },
  { role: 'PM', title: 'Release decision', task: 'Synthesize the handoffs into a release recommendation, open risks, and a human approval checklist.' },
] as const;
const departments = ['Engineering', 'Product', 'Design', 'Finance', 'Marketing', 'Sales', 'Operations'];
const inputClass = 'w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5 text-[12px] text-[var(--color-text-primary)]';
const labelClass = 'mb-1.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-dim)]';
const buttonClass = 'rounded-full bg-[var(--color-primary)] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[var(--color-signal-dark)] disabled:cursor-not-allowed disabled:opacity-40';

function Tree({ parentId, units, depth = 0 }: { parentId: string | null; units: OrgUnit[]; depth?: number }) {
  return <ul className={depth ? 'ml-5 border-l border-[var(--color-border)] pl-4' : ''}>{units.filter((unit) => unit.parentId === parentId).map((unit) => <li key={unit.id} className="py-1.5"><span className={`inline-flex rounded-md px-2 py-1 text-[12px] ${depth === 0 ? 'bg-[#171719] font-semibold text-white' : 'bg-[var(--color-surface)] text-[var(--color-text-primary)]'}`}>{unit.name}</span><Tree parentId={unit.id} units={units} depth={depth + 1} /></li>)}</ul>;
}

export function FactoryPodDemo() {
  const [state, setState] = useState<DemoState>(seed);
  const [loaded, setLoaded] = useState(false);
  const [personaName, setPersonaName] = useState('');
  const [personaRole, setPersonaRole] = useState('');
  const [personaDepartment, setPersonaDepartment] = useState('Engineering');
  const [personaMission, setPersonaMission] = useState('');
  const [unitName, setUnitName] = useState('');
  const [unitParent, setUnitParent] = useState('acme');
  const [podName, setPodName] = useState('');
  const [podUnit, setPodUnit] = useState('regulated');
  const [podUseCase, setPodUseCase] = useState('');
  const [podGoal, setPodGoal] = useState('');
  const [podMembers, setPodMembers] = useState<string[]>(seedPersonas.map((persona) => persona.id));
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(accountStorageKey('factory-pod-demo-v1'));
        if (saved) {
          const parsed = JSON.parse(saved) as DemoState;
          if (Array.isArray(parsed.units) && Array.isArray(parsed.personas) && Array.isArray(parsed.pods) && parsed.pods.length) setState(parsed);
        }
      } catch { /* Keep the seeded demo if storage is unavailable. */ }
      setLoaded(true);
    });
  }, []);
  useEffect(() => { if (loaded) { try { localStorage.setItem(accountStorageKey('factory-pod-demo-v1'), JSON.stringify(state)); } catch { /* Demo still works without browser storage. */ } } }, [loaded, state]);

  const pod = state.pods.find((item) => item.id === state.selectedPodId) ?? state.pods[0];
  const unit = state.units.find((item) => item.id === pod.orgUnitId);
  const nextStep = pod.runs.length;
  const current = stages[nextStep];
  const assigned = current ? state.personas.find((persona) => pod.personaIds.includes(persona.id) && persona.role.toLowerCase() === current.role.toLowerCase()) : undefined;
  const updatePod = (changes: Partial<Pod>) => setState((previous) => ({ ...previous, pods: previous.pods.map((item) => item.id === pod.id ? { ...item, ...changes } : item) }));
  const toggleActiveMember = (id: string) => updatePod({ personaIds: pod.personaIds.includes(id) ? pod.personaIds.filter((memberId) => memberId !== id) : [...pod.personaIds, id] });

  const unitNames = state.units.map((item) => item.name);
  const unitNamed = (name: string) => state.units.find((item) => item.name === name)!.id;
  const personaNames = state.personas.map((persona) => persona.name);
  const short = (set: (value: string) => void) => (value: string) => set(value.slice(0, 80));
  useScreenFields([
    { id: 'unitParent', label: 'New org unit: parent', value: state.units.find((item) => item.id === unitParent)?.name ?? '', options: unitNames, set: (name: string) => setUnitParent(unitNamed(name)) },
    { id: 'unitName', label: 'New org unit: name', value: unitName, set: short(setUnitName) },
    { id: 'personaName', label: 'New persona: name', value: personaName, set: short(setPersonaName) },
    { id: 'personaRole', label: 'New persona: role', value: personaRole, set: short(setPersonaRole) },
    { id: 'personaDepartment', label: 'New persona: department', value: personaDepartment, options: departments, set: setPersonaDepartment },
    { id: 'personaMission', label: 'New persona: mission', value: personaMission, set: setPersonaMission },
    { id: 'podName', label: 'New POD: name', value: podName, set: short(setPodName) },
    { id: 'podUnit', label: 'New POD: org unit', value: state.units.find((item) => item.id === podUnit)?.name ?? '', options: unitNames, set: (name: string) => setPodUnit(unitNamed(name)) },
    { id: 'podUseCase', label: 'New POD: use case', value: podUseCase, set: setPodUseCase },
    { id: 'podGoal', label: 'New POD: goal', value: podGoal, set: setPodGoal },
    { id: 'podMembers', label: 'New POD: personas', value: state.personas.filter((persona) => podMembers.includes(persona.id)).map((persona) => persona.name), options: personaNames, multiple: true, set: (names: string[]) => setPodMembers(state.personas.filter((persona) => names.includes(persona.name)).map((persona) => persona.id)) },
  ]);

  const addPersona = (event: React.FormEvent) => {
    event.preventDefault();
    if (!personaName.trim() || !personaRole.trim()) return;
    const persona: Persona = { id: crypto.randomUUID(), name: personaName.trim(), role: personaRole.trim(), department: personaDepartment, mission: personaMission.trim() || `Contribute ${personaRole.trim()} expertise to the POD.` };
    setState((previous) => ({ ...previous, personas: [...previous.personas, persona] }));
    setPersonaName(''); setPersonaRole(''); setPersonaMission('');
  };
  const addUnit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!unitName.trim()) return;
    setState((previous) => ({ ...previous, units: [...previous.units, { id: crypto.randomUUID(), name: unitName.trim(), parentId: unitParent }] }));
    setUnitName('');
  };
  const addPod = (event: React.FormEvent) => {
    event.preventDefault();
    if (!podName.trim() || !podUseCase.trim() || !podGoal.trim() || !podMembers.length) return;
    const id = crypto.randomUUID();
    setState((previous) => ({ ...previous, selectedPodId: id, pods: [...previous.pods, { id, name: podName.trim(), orgUnitId: podUnit, useCase: podUseCase.trim(), goal: podGoal.trim(), personaIds: podMembers, harness: 'claude', runs: [] }] }));
    setPodName(''); setPodUseCase(''); setPodGoal(''); setError('');
  };
  const runStage = async () => {
    if (!current || !assigned || running) return;
    setRunning(true); setError('');
    try {
      const model = useModelSettingsStore.getState();
      const response = await fetch(appPath('/api/dark-factory/pod-run'), { method: 'POST', headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('pod-run') }, body: JSON.stringify({ credential: model.credential || undefined, execution: model.loaded ? { provider: model.provider, modelId: model.modelId, endpoint: model.endpoint, region: model.region } : undefined, harness: pod.harness, role: assigned.role, persona: assigned.name, pod: pod.name, orgUnit: unit?.name ?? 'Example organization', useCase: pod.useCase, goal: pod.goal, task: current.task, priorArtifact: pod.runs.at(-1)?.output ?? '' }) });
      const result = await response.json() as { output?: string; error?: string };
      if (!response.ok || !result.output) throw new Error(result.error ?? 'The harness returned no artifact.');
      updatePod({ runs: [...pod.runs, { step: nextStep, output: result.output, harness: pod.harness }] });
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The harness run failed.'); }
    finally { setRunning(false); }
  };

  return <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
    <DarkFactoryPersistence />
    <DarkFactoryCopilot />
    <header className="border-b border-[#2A2A2A] bg-[#171719] px-5 py-4 text-white sm:px-10"><div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4"><div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">AI Software Factory</p><p className="mt-1 font-[family-name:var(--font-heading)] text-[18px] font-semibold">POD execution studio</p></div><Link href="/dark-factory" className="rounded-full border border-white/25 px-4 py-2 text-[11px] font-semibold">Factory overview</Link></div></header>
    <section className="border-b border-[var(--color-border)] bg-white px-5 py-10 sm:px-10"><div className="mx-auto max-w-[1240px]"><p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Settings → Enterprise Controls → Personas</p><h1 className="mt-3 font-[family-name:var(--font-heading)] text-[36px] font-semibold tracking-[-0.04em] sm:text-[48px]">Build a team. Run the handoffs.</h1><p className="mt-3 max-w-[780px] text-sm leading-6 text-[var(--color-text-secondary)]">Configure an organization, assign personas to a delivery POD, select Claude Code or Codex, and execute each role’s artifact in sequence. The harness produces handoff documents; this demo does not change application code.</p><nav className="mt-6 flex flex-wrap gap-2" aria-label="POD demo sections">{[['#organization', 'Organization'], ['#personas', 'Personas'], ['#pods', 'PODs'], ['#execution', 'Execute']].map(([href, label]) => <a key={href} href={href} className="rounded-full border border-[var(--color-border)] px-4 py-2 text-[11px] font-semibold hover:border-[var(--color-primary)]">{label}</a>)}</nav></div></section>
    <div className="mx-auto grid max-w-[1240px] gap-6 px-5 py-8 sm:px-10 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="space-y-6">
        <Card id="organization" className="scroll-mt-5 border-[var(--color-border)] bg-white"><CardHeader><CardTitle className="text-[17px]">Organization</CardTitle></CardHeader><CardContent><Tree parentId={null} units={state.units} /><form onSubmit={addUnit} className="mt-5 border-t border-[var(--color-border)] pt-4"><p className="mb-3 text-[12px] font-semibold">Add org unit</p><label className={labelClass} htmlFor="unit-parent">Parent</label><select id="unit-parent" className={inputClass} value={unitParent} onChange={(event) => setUnitParent(event.target.value)}>{state.units.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><label className={`${labelClass} mt-3`} htmlFor="unit-name">Name</label><input id="unit-name" className={inputClass} value={unitName} onChange={(event) => setUnitName(event.target.value)} maxLength={80} placeholder="New team" /><button className={`${buttonClass} mt-3`} type="submit" disabled={!unitName.trim()}>Add unit</button></form></CardContent></Card>
        <Card id="personas" className="scroll-mt-5 border-[var(--color-border)] bg-white"><CardHeader><CardTitle className="text-[17px]">Personas <span className="ml-1 text-[11px] font-normal text-[var(--color-text-muted)]">{state.personas.length}</span></CardTitle></CardHeader><CardContent><div className="space-y-2">{state.personas.map((persona) => <div key={persona.id} className="rounded-lg border border-[var(--color-border)] p-3"><div className="flex items-center justify-between gap-2"><strong className="text-[12px]">{persona.name}</strong><span className="rounded-full bg-[var(--color-primary-bg)] px-2 py-1 text-[9px] font-bold text-[var(--color-primary)]">{persona.department}</span></div><p className="mt-1 text-[10px] text-[var(--color-text-secondary)]">{persona.role} · {persona.mission}</p></div>)}</div><form onSubmit={addPersona} className="mt-5 border-t border-[var(--color-border)] pt-4"><p className="mb-3 text-[12px] font-semibold">Create persona</p><label className={labelClass} htmlFor="persona-name">Name</label><input id="persona-name" className={inputClass} value={personaName} onChange={(event) => setPersonaName(event.target.value)} maxLength={80} placeholder="QA Engineer" /><label className={`${labelClass} mt-3`} htmlFor="persona-role">Role</label><input id="persona-role" className={inputClass} value={personaRole} onChange={(event) => setPersonaRole(event.target.value)} maxLength={80} placeholder="QA Engineer" /><label className={`${labelClass} mt-3`} htmlFor="persona-dept">Department</label><select id="persona-dept" className={inputClass} value={personaDepartment} onChange={(event) => setPersonaDepartment(event.target.value)}>{departments.map((department) => <option key={department}>{department}</option>)}</select><label className={`${labelClass} mt-3`} htmlFor="persona-mission">Mission</label><input id="persona-mission" className={inputClass} value={personaMission} onChange={(event) => setPersonaMission(event.target.value)} maxLength={200} placeholder="What this persona contributes" /><button className={`${buttonClass} mt-3`} type="submit" disabled={!personaName.trim() || !personaRole.trim()}>Create persona</button></form></CardContent></Card>
      </div>
      <div className="space-y-6">
        <Card id="pods" className="scroll-mt-5 border-[var(--color-border)] bg-white"><CardHeader><CardTitle className="text-[17px]">Delivery PODs</CardTitle></CardHeader><CardContent><div className="flex flex-wrap gap-2">{state.pods.map((item) => <button key={item.id} type="button" onClick={() => { setState((previous) => ({ ...previous, selectedPodId: item.id })); setError(''); }} className={`rounded-full border px-3 py-2 text-[11px] font-semibold ${item.id === pod.id ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>{item.name}</button>)}</div><div className="mt-5 rounded-xl bg-[var(--color-surface)] p-5"><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">{unit?.name} · {pod.personaIds.length} personas</p><h2 className="mt-2 font-[family-name:var(--font-heading)] text-[22px] font-semibold">{pod.useCase}</h2><p className="mt-2 text-[12px] leading-5 text-[var(--color-text-secondary)]">{pod.goal}</p><div className="mt-4 flex flex-wrap gap-1.5">{state.personas.filter((persona) => pod.personaIds.includes(persona.id)).map((persona) => <span key={persona.id} className="rounded-full border border-[var(--color-border)] bg-white px-2.5 py-1 text-[10px]">{persona.name}</span>)}</div></div><details className="mt-3 rounded-lg border border-[var(--color-border)] p-3"><summary className="cursor-pointer text-[11px] font-semibold">Edit POD roster</summary><div className="mt-3 grid gap-2 sm:grid-cols-2">{state.personas.map((persona) => <label key={persona.id} className="flex items-center gap-2 text-[11px]"><input type="checkbox" checked={pod.personaIds.includes(persona.id)} onChange={() => toggleActiveMember(persona.id)} />{persona.name} <span className="text-[var(--color-text-muted)]">({persona.role})</span></label>)}</div></details><form onSubmit={addPod} className="mt-6 border-t border-[var(--color-border)] pt-5"><p className="mb-4 text-[13px] font-semibold">Create another POD</p><div className="grid gap-3 sm:grid-cols-2"><div><label className={labelClass} htmlFor="pod-name">POD name</label><input id="pod-name" className={inputClass} value={podName} onChange={(event) => setPodName(event.target.value)} maxLength={100} placeholder="Client delivery POD" /></div><div><label className={labelClass} htmlFor="pod-unit">Org unit</label><select id="pod-unit" className={inputClass} value={podUnit} onChange={(event) => setPodUnit(event.target.value)}>{state.units.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div></div><label className={`${labelClass} mt-3`} htmlFor="pod-use-case">Use case</label><input id="pod-use-case" className={inputClass} value={podUseCase} onChange={(event) => setPodUseCase(event.target.value)} maxLength={300} placeholder="Launch a client self-service portal" /><label className={`${labelClass} mt-3`} htmlFor="pod-goal">Outcome</label><textarea id="pod-goal" className={inputClass} value={podGoal} onChange={(event) => setPodGoal(event.target.value)} maxLength={1200} rows={2} placeholder="What the POD must deliver and prove" /><p className="mb-2 mt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-dim)]">Assign personas</p><div className="grid gap-2 sm:grid-cols-2">{state.personas.map((persona) => <label key={persona.id} className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2 text-[11px]"><input type="checkbox" checked={podMembers.includes(persona.id)} onChange={() => setPodMembers((previous) => previous.includes(persona.id) ? previous.filter((id) => id !== persona.id) : [...previous, persona.id])} />{persona.name}</label>)}</div><button className={`${buttonClass} mt-4`} type="submit" disabled={!podName.trim() || !podUseCase.trim() || !podGoal.trim() || !podMembers.length}>Create POD</button></form></CardContent></Card>
        <Card id="execution" className="scroll-mt-5 border-[var(--color-border)] bg-white"><CardHeader><CardTitle className="text-[17px]">Execute the factory</CardTitle></CardHeader><CardContent><p className="text-[12px] leading-5 text-[var(--color-text-secondary)]">Each persona receives the previous artifact and creates the next handoff. Choose a locally installed harness, then run one stage at a time.</p><SharedKeyNotice className="mt-3" /><div className="mt-4 flex flex-wrap items-end gap-3"><div className="min-w-[190px]"><label className={labelClass} htmlFor="harness">Agent harness</label><select id="harness" className={inputClass} value={pod.harness} onChange={(event) => updatePod({ harness: event.target.value as Pod['harness'] })}><option value="claude">Claude Code</option><option value="codex">Codex CLI</option></select></div><span className="pb-2 text-[10px] text-[var(--color-text-muted)]">Local development execution · artifact only</span></div><ol className="mt-6 space-y-2">{stages.map((stage, index) => { const persona = state.personas.find((item) => pod.personaIds.includes(item.id) && item.role.toLowerCase() === stage.role.toLowerCase()); const completed = pod.runs[index]; return <li key={`${stage.role}-${index}`} className={`rounded-xl border p-4 ${index === nextStep ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)]' : 'border-[var(--color-border)]'}`}><div className="flex flex-wrap items-center gap-2"><span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[var(--color-primary)]">{String(index + 1).padStart(2, '0')}</span><strong className="text-[12px]">{stage.title}</strong><span className="text-[10px] text-[var(--color-text-muted)]">{persona?.name ?? `Unassigned: ${stage.role}`}</span>{completed && <span className="ml-auto rounded-full bg-[var(--color-success-bg)] px-2 py-1 text-[9px] font-bold text-[var(--color-success)]">Completed · {completed.harness === 'claude' ? 'Claude Code' : 'Codex'}</span>}</div><p className="mt-1 text-[11px] leading-5 text-[var(--color-text-secondary)]">{stage.task}</p>{completed && <details className="mt-3 rounded-lg bg-white p-3"><summary className="cursor-pointer text-[11px] font-semibold">View handoff artifact</summary><pre className="mt-3 whitespace-pre-wrap font-[family-name:var(--font-mono)] text-[10px] leading-5 text-[var(--color-text-secondary)]">{completed.output}</pre></details>}</li>; })}</ol>{current ? <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" className={buttonClass} disabled={!assigned || running} onClick={() => void runStage()}>{running ? `Running ${pod.harness === 'claude' ? 'Claude Code' : 'Codex'}…` : `Run ${current.title} →`}</button>{!assigned && <span className="text-[11px] text-[var(--color-warning)]">Assign a {current.role} persona to this POD to continue.</span>}</div> : <p className="mt-5 rounded-lg bg-[var(--color-success-bg)] p-3 text-[12px] font-semibold text-[var(--color-success)]">All seven handoffs are complete. Review the final release decision above.</p>}{error && <p role="alert" className="mt-3 rounded-lg bg-[var(--color-primary-bg)] p-3 text-[11px] text-[var(--color-primary)]">{error}</p>}{pod.runs.length > 0 && <button type="button" onClick={() => { updatePod({ runs: [] }); setError(''); }} className="mt-5 text-[11px] font-semibold text-[var(--color-text-secondary)] underline">Reset this POD run</button>}</CardContent></Card>
      </div>
    </div>
  </main>;
}
