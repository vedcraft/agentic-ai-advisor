// SPDX-License-Identifier: Apache-2.0
// Demonstration of agent PODs: org units, personas and task runs, kept in browser storage.
'use client';

import { accountStorageKey } from '@/lib/account-storage';

import { strToU8, zipSync } from 'fflate';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { appPath } from '@/lib/app-path';
import { sessionAiKeyHeaders } from '@/services/session-ai-keys';
import { useModelSettingsStore } from '@/store/model-settings-store';
import { SharedKeyNotice } from '@/components/layout/SharedKeyNotice';
import { DarkFactoryCopilot } from './DarkFactoryCopilot';
import { DarkFactoryPersistence } from './DarkFactoryPersistence';
import { OrgContextCard } from './OrgContextCard';
import { PodKanban, type KanbanCard } from './PodKanban';
import { WorkingRing } from './WorkingRing';
import { TechInsights } from './TechInsights';
import { PodTaskList } from './PodTaskList';
import { BREAKDOWN, isDone, isReady, parseStories, priorFor, runOf, taskText, tasksFor, TIGHT_PRIOR, type Run, type Story, type Task } from '@/services/pod-tasks';
import { useScreenFields } from '@/store/screen-fields-store';

type Persona = { id: string; name: string; role: string; department: string; mission: string; expertise: string; goals: string };
type OrgUnit = { id: string; name: string; parentId: string | null };
type Pod = { id: string; name: string; orgUnitId: string; useCase: string; goal: string; personaIds: string[]; harness: 'claude' | 'codex'; runs: Run[]; stories?: Story[]; droppedStories?: string[]; assignees?: Record<string, string> };
type DemoState = { units: OrgUnit[]; personas: Persona[]; pods: Pod[]; selectedPodId: string };

const seedPersonas: Persona[] = [
  { id: 'ba', name: 'Business Analyst', role: 'Business Analyst', department: 'Product', mission: 'Translate the business need into clear requirements and acceptance criteria.', expertise: 'Requirements elicitation, user journeys, acceptance criteria', goals: 'Leave no ambiguous or untestable requirement.' },
  { id: 'pm', name: 'Product Manager', role: 'PM', department: 'Product', mission: 'Prioritize scope, define outcomes, and approve the release decision.', expertise: 'Prioritization, success metrics, release planning', goals: 'Ship the smallest scope that proves the outcome.' },
  { id: 'architect', name: 'Solution Architect', role: 'Architect', department: 'Engineering', mission: 'Design service boundaries, data flows, and integration decisions.', expertise: 'System design, data flows, integration, architecture decisions', goals: 'Keep the design simple, secure and easy to change.' },
  { id: 'frontend', name: 'Frontend Developer', role: 'Front end developer', department: 'Engineering', mission: 'Specify the user interface and accessible client interactions.', expertise: 'Accessible UI, client state, form design, frontend testing', goals: 'Make every journey usable and accessible.' },
  { id: 'backend', name: 'Backend Developer', role: 'Backend developer', department: 'Engineering', mission: 'Specify APIs, persistence, integration, and verification.', expertise: 'API design, data modelling, audit logging, integration testing', goals: 'Deliver verifiable and resilient services.' },
  { id: 'security', name: 'Security Reviewer', role: 'Security reviewer', department: 'Engineering', mission: 'Review data handling, access controls, and release risks.', expertise: 'Threat modelling, access control, data protection, compliance evidence', goals: 'Find release blockers before they ship.' },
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

// Optional persona text sent with each run; lengths match the pod-run request schema.
const personaTexts = [['mission', 'Mission', 'What this persona contributes'], ['expertise', 'Expertise', 'Skills and domain knowledge'], ['goals', 'Goals', 'What this persona tries to achieve']] as const;
// Heavy dependencies, and only needed once the Assign view is opened.
const PodAssignBoard = dynamic(() => import('./PodAssignBoard'), { ssr: false, loading: () => <p className="mt-6 text-[11px]">Loading…</p> });
// Only local development can start a CLI; a deployment always calls a hosted model.
const hosted = process.env.NODE_ENV !== 'development';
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
  const [personaExpertise, setPersonaExpertise] = useState('');
  const [personaGoals, setPersonaGoals] = useState('');
  const [view, setView] = useState<'List' | 'Kanban' | 'Assign'>('List');
  const [steps, setSteps] = useState<string[]>([]);
  const [insights, setInsights] = useState<{ log: string[]; live: string }>({ log: [], live: '' });
  const [expanded, setExpanded] = useState(false);
  const runAbort = useRef<AbortController | null>(null);
  const [running, setRunning] = useState<{ podId: string; key: string } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(accountStorageKey('factory-pod-demo-v1'));
        if (saved) {
          const parsed = JSON.parse(saved) as DemoState;
          if (Array.isArray(parsed.units) && Array.isArray(parsed.personas) && Array.isArray(parsed.pods) && parsed.pods.length) setState({ ...parsed, pods: parsed.pods.map((item) => ({ ...item, runs: item.runs.map((run) => ({ ...run, key: run.key ?? String(run.step) })) })), personas: parsed.personas.map((persona) => ({ ...seedPersonas.find((item) => item.id === persona.id), ...persona, expertise: persona.expertise ?? seedPersonas.find((item) => item.id === persona.id)?.expertise ?? '', goals: persona.goals ?? seedPersonas.find((item) => item.id === persona.id)?.goals ?? '' })) });
        }
      } catch { /* Keep the seeded demo if storage is unavailable. */ }
      setLoaded(true);
    });
  }, []);
  useEffect(() => { if (loaded) { try { localStorage.setItem(accountStorageKey('factory-pod-demo-v1'), JSON.stringify(state)); } catch { /* Demo still works without browser storage. */ } } }, [loaded, state]);

  useEffect(() => {
    if (!expanded) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setExpanded(false); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', close);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', close); };
  }, [expanded]);

  const pod = state.pods.find((item) => item.id === state.selectedPodId) ?? state.pods[0];
  const unit = state.units.find((item) => item.id === pod.orgUnitId);
  const roster = state.personas.filter((persona) => pod.personaIds.includes(persona.id));
  const tasks = tasksFor(pod);
  const next = tasks.find((task) => isReady(pod, task));
  const runningKey = running?.podId === pod.id ? running.key : undefined;
  // Every view and the run itself use this: a manual assignment wins ('' is unassigned), else the role match,
  // spreading stories across personas that share a role.
  const ownerOf = (task: Task) => {
    const chosen = pod.assignees?.[task.key];
    if (chosen === '') return undefined;
    // Finished work keeps the persona that did it, also after that persona leaves the POD.
    if (isDone(pod, task.key)) { const author = state.personas.find((persona) => persona.id === chosen); if (author) return author; }
    const matches = roster.filter((persona) => persona.role.toLowerCase() === task.role.toLowerCase());
    return roster.find((persona) => persona.id === chosen) ?? matches[task.storyIndex % matches.length];
  };
  const updatePod = (changes: Partial<Pod>) => setState((previous) => ({ ...previous, pods: previous.pods.map((item) => item.id === pod.id ? { ...item, ...changes } : item) }));
  const toggleActiveMember = (id: string) => updatePod({ personaIds: pod.personaIds.includes(id) ? pod.personaIds.filter((memberId) => memberId !== id) : [...pod.personaIds, id] });

  const unitNames = state.units.map((item) => item.name);
  const unitNamed = (name: string) => state.units.find((item) => item.name === name)!.id;
  const personaNames = state.personas.map((persona) => persona.name);
  // The same limits as the form inputs and the pod-run request.
  const short = (set: (value: string) => void, max = 80) => (value: string) => set(value.slice(0, max));
  useScreenFields([
    { id: 'unitParent', label: 'New org unit: parent', value: state.units.find((item) => item.id === unitParent)?.name ?? '', options: unitNames, set: (name: string) => setUnitParent(unitNamed(name)) },
    { id: 'unitName', label: 'New org unit: name', value: unitName, set: short(setUnitName) },
    { id: 'personaName', label: 'New persona: name', value: personaName, set: short(setPersonaName) },
    { id: 'personaRole', label: 'New persona: role', value: personaRole, set: short(setPersonaRole) },
    { id: 'personaDepartment', label: 'New persona: department', value: personaDepartment, options: departments, set: setPersonaDepartment },
    { id: 'personaMission', label: 'New persona: mission', value: personaMission, set: short(setPersonaMission, 500) },
    { id: 'personaExpertise', label: 'New persona: expertise', value: personaExpertise, set: short(setPersonaExpertise, 500) },
    { id: 'personaGoals', label: 'New persona: goals', value: personaGoals, set: short(setPersonaGoals, 500) },
    { id: 'podName', label: 'New POD: name', value: podName, set: short(setPodName) },
    { id: 'podUnit', label: 'New POD: org unit', value: state.units.find((item) => item.id === podUnit)?.name ?? '', options: unitNames, set: (name: string) => setPodUnit(unitNamed(name)) },
    { id: 'podUseCase', label: 'New POD: use case', value: podUseCase, set: short(setPodUseCase, 300) },
    { id: 'podGoal', label: 'New POD: goal', value: podGoal, set: short(setPodGoal, 1200) },
    { id: 'podMembers', label: 'New POD: personas', value: state.personas.filter((persona) => podMembers.includes(persona.id)).map((persona) => persona.name), options: personaNames, multiple: true, set: (names: string[]) => setPodMembers(state.personas.filter((persona) => names.includes(persona.name)).map((persona) => persona.id)) },
  ]);

  const cards: KanbanCard[] = tasks.map((task) => {
    const owner = ownerOf(task);
    const column = isDone(pod, task.key) ? 'Done' : runningKey === task.key ? 'Running' : !owner ? 'Blocked' : isReady(pod, task) && !running ? 'Ready' : 'Waiting';
    return { key: task.key, title: task.title, owner: owner?.name ?? `Unassigned: ${task.role}`, column, output: runOf(pod, task.key)?.output };
  });
  const addPersona = (event: React.FormEvent) => {
    event.preventDefault();
    if (!personaName.trim() || !personaRole.trim()) return;
    const persona: Persona = { id: crypto.randomUUID(), name: personaName.trim(), role: personaRole.trim(), department: personaDepartment, mission: personaMission.trim() || `Contribute ${personaRole.trim()} expertise to the POD.`, expertise: personaExpertise.trim(), goals: personaGoals.trim() };
    setState((previous) => ({ ...previous, personas: [...previous.personas, persona] }));
    setPersonaName(''); setPersonaRole(''); setPersonaMission(''); setPersonaExpertise(''); setPersonaGoals('');
  };
  const updatePersona = (id: string, changes: Partial<Persona>) => setState((previous) => ({ ...previous, personas: previous.personas.map((item) => item.id === id ? { ...item, ...changes } : item) }));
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
  const exportZip = () => {
    const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    const files = Object.fromEntries(tasks.flatMap((task, index) => {
      const output = task.key === BREAKDOWN ? pod.stories?.map((story) => `## ${story.ref} ${story.title}\n${story.description}\n\n${story.acceptance.map((item) => `- ${item}`).join('\n')}`).join('\n\n') : runOf(pod, task.key)?.output;
      return output ? [[`${String(index + 1).padStart(2, '0')}-${slug(task.title)}.md`, strToU8(output)]] : [];
    }));
    const url = URL.createObjectURL(new Blob([new Uint8Array(zipSync(files))], { type: 'application/zip' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${pod.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-artifacts.zip`;
    link.click();
    URL.revokeObjectURL(url);
  };
  const runTask = async (key: string) => {
    const task = tasks.find((item) => item.key === key);
    const assigned = task && ownerOf(task);
    if (!task || !assigned || running || !isReady(pod, task)) return;
    const breakdown = task.key === BREAKDOWN;
    const podId = pod.id;
    // The POD may be edited while the model works, so apply the result to its latest state.
    const apply = (change: (item: Pod) => Partial<Pod>) => setState((previous) => ({ ...previous, pods: previous.pods.map((item) => item.id === podId ? { ...item, ...change(item) } : item) }));
    setRunning({ podId, key }); setError(''); setSteps(['Sending the handoff']); setInsights({ log: [], live: '' });
    const started = Date.now();
    const addLog = (line: string) => setInsights((previous) => ({ ...previous, log: [...previous.log, `${((Date.now() - started) / 1000).toFixed(1).padStart(5)}s  ${line}`] }));
    try {
      const model = useModelSettingsStore.getState();
      runAbort.current = new AbortController();
      const response = await fetch(appPath('/api/software-ai-factory/pod-run'), { method: 'POST', signal: runAbort.current.signal, headers: { 'Content-Type': 'application/json', ...sessionAiKeyHeaders('pod-run') }, body: JSON.stringify({ credential: model.credential || undefined, execution: model.loaded ? { provider: model.provider, modelId: model.modelId, endpoint: model.endpoint, region: model.region } : undefined, harness: pod.harness, mode: breakdown ? 'breakdown' : 'artifact', role: assigned.role, persona: assigned.name, mission: assigned.mission.slice(0, 500), expertise: assigned.expertise.slice(0, 500), goals: assigned.goals.slice(0, 500), pod: pod.name, orgUnit: unit?.name ?? 'Example organization', useCase: pod.useCase.slice(0, 300), goal: pod.goal.slice(0, 1200), task: taskText(task), priorArtifact: priorFor(pod, task, hosted && model.provider === 'groq' ? TIGHT_PRIOR : undefined) }) });
      type Event = { status?: string; log?: string; live?: string; output?: string; error?: string; context?: string[]; omitted?: string[]; harness?: Run['harness']; model?: string };
      let result: Event = {};
      if (!response.ok || !response.body) result = await response.json() as Event;
      else {
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const lines = (buffer + value).split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) {
            const event = JSON.parse(line) as Event;
            const status = event.status;
            // A newer line with the same label before "·" replaces the previous one.
            const { log, live } = event;
            if (log) addLog(log);
            else if (live) setInsights((previous) => ({ ...previous, live }));
            else if (status) setSteps((previous) => [...(status.includes(' · ') && previous.at(-1)?.split(' · ')[0] === status.split(' · ')[0] ? previous.slice(0, -1) : previous), status]);
            else result = event;
          }
        }
      }
      if (!response.ok || !result.output) throw new Error(result.error ?? 'The harness returned no artifact.');
      if (breakdown) {
        const { stories, dropped } = parseStories(result.output, () => crypto.randomUUID());
        apply((item) => ({ stories, droppedStories: dropped, assignees: { ...item.assignees, [key]: assigned.id } }));
      } else {
        const run = { key, output: result.output, harness: result.harness ?? pod.harness, model: result.model, context: result.context, omitted: result.omitted };
        apply((item) => ({ runs: [...item.runs, run], assignees: { ...item.assignees, [key]: assigned.id } }));
      }
    } catch (cause) { setError(runAbort.current?.signal.aborted ? 'Run stopped. Nothing was saved for this stage.' : cause instanceof Error ? cause.message : 'The harness run failed.'); }
    finally { setRunning(null); }
  };

  return <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
    <DarkFactoryPersistence />
    <DarkFactoryCopilot />
    <header className="border-b border-[#2A2A2A] bg-[#171719] px-5 py-4 text-white sm:px-10"><div className="mx-auto flex items-center justify-between gap-4"><div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">AI Software Factory</p><p className="mt-1 font-[family-name:var(--font-heading)] text-[18px] font-semibold">POD execution studio <span className="ml-2 rounded-full border border-white/25 px-2 py-0.5 align-middle font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em]">Early preview</span></p></div><Link href="/software-ai-factory" className="rounded-full border border-white/25 px-4 py-2 text-[11px] font-semibold">Factory overview</Link></div></header>
    <section className="border-b border-[var(--color-border)] bg-white px-5 py-10 sm:px-10"><div className="mx-auto"><p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Settings → Enterprise Controls → Personas</p><h1 className="mt-3 font-[family-name:var(--font-heading)] text-[36px] font-semibold tracking-[-0.04em] sm:text-[48px]">Delivery POD setup and runs</h1><p className="mt-3 max-w-[780px] text-sm leading-6 text-[var(--color-text-secondary)]">Configure an organization, assign personas to a delivery POD, plan and design the work, break it into stories, and hand each story to a developer persona. You get Markdown artifacts to review; no application code is changed yet.</p><nav className="mt-6 flex flex-wrap gap-2" aria-label="POD studio sections">{[['#organization', 'Organization'], ['#personas', 'Personas'], ['#context', 'Context'], ['#pods', 'PODs'], ['#execution', 'Execute']].map(([href, label]) => <a key={href} href={href} className="rounded-full border border-[var(--color-border)] px-4 py-2 text-[11px] font-semibold hover:border-[var(--color-primary)]">{label}</a>)}</nav></div></section>
    <div className="mx-auto grid gap-6 px-5 py-8 sm:px-10 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="space-y-6">
        <Card id="organization" className="scroll-mt-5 border-[var(--color-border)] bg-white"><CardHeader><CardTitle className="text-[17px]">Organization</CardTitle></CardHeader><CardContent><Tree parentId={null} units={state.units} /><form onSubmit={addUnit} className="mt-5 border-t border-[var(--color-border)] pt-4"><p className="mb-3 text-[12px] font-semibold">Add org unit</p><label className={labelClass} htmlFor="unit-parent">Parent</label><select id="unit-parent" className={inputClass} value={unitParent} onChange={(event) => setUnitParent(event.target.value)}>{state.units.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><label className={`${labelClass} mt-3`} htmlFor="unit-name">Name</label><input id="unit-name" className={inputClass} value={unitName} onChange={(event) => setUnitName(event.target.value)} maxLength={80} placeholder="New team" /><button className={`${buttonClass} mt-3`} type="submit" disabled={!unitName.trim()}>Add unit</button></form></CardContent></Card>
        <Card id="personas" className="scroll-mt-5 border-[var(--color-border)] bg-white"><CardHeader><CardTitle className="text-[17px]">Personas <span className="ml-1 text-[11px] font-normal text-[var(--color-text-muted)]">{state.personas.length}</span></CardTitle></CardHeader><CardContent><div className="space-y-2">{state.personas.map((persona) => <div key={persona.id} className="rounded-lg border border-[var(--color-border)] p-3"><div className="flex items-center justify-between gap-2"><strong className="text-[12px]">{persona.name}</strong><span className="rounded-full bg-[var(--color-primary-bg)] px-2 py-1 text-[9px] font-bold text-[var(--color-primary)]">{persona.department}</span></div><p className="mt-1 text-[10px] text-[var(--color-text-secondary)]">{persona.role} · {persona.mission}</p><details className="mt-2"><summary className="cursor-pointer text-[10px] font-semibold">Edit profile</summary>{personaTexts.map(([key, label, hint]) => <label key={key} className={`${labelClass} mt-2`}>{label}<textarea className={`${inputClass} mt-1 font-normal normal-case tracking-normal`} rows={2} maxLength={500} placeholder={hint} value={persona[key]} onChange={(event) => updatePersona(persona.id, { [key]: event.target.value })} /></label>)}</details></div>)}</div><form onSubmit={addPersona} className="mt-5 border-t border-[var(--color-border)] pt-4"><p className="mb-3 text-[12px] font-semibold">Create persona</p><label className={labelClass} htmlFor="persona-name">Name</label><input id="persona-name" className={inputClass} value={personaName} onChange={(event) => setPersonaName(event.target.value)} maxLength={80} placeholder="QA Engineer" /><label className={`${labelClass} mt-3`} htmlFor="persona-role">Role</label><input id="persona-role" className={inputClass} value={personaRole} onChange={(event) => setPersonaRole(event.target.value)} maxLength={80} placeholder="QA Engineer" /><label className={`${labelClass} mt-3`} htmlFor="persona-dept">Department</label><select id="persona-dept" className={inputClass} value={personaDepartment} onChange={(event) => setPersonaDepartment(event.target.value)}>{departments.map((department) => <option key={department}>{department}</option>)}</select><label className={`${labelClass} mt-3`} htmlFor="persona-mission">Mission</label><input id="persona-mission" className={inputClass} value={personaMission} onChange={(event) => setPersonaMission(event.target.value)} maxLength={500} placeholder="What this persona contributes" /><label className={`${labelClass} mt-3`} htmlFor="persona-expertise">Expertise</label><input id="persona-expertise" className={inputClass} value={personaExpertise} onChange={(event) => setPersonaExpertise(event.target.value)} maxLength={500} placeholder="Skills and domain knowledge" /><label className={`${labelClass} mt-3`} htmlFor="persona-goals">Goals</label><input id="persona-goals" className={inputClass} value={personaGoals} onChange={(event) => setPersonaGoals(event.target.value)} maxLength={500} placeholder="What this persona tries to achieve" /><button className={`${buttonClass} mt-3`} type="submit" disabled={!personaName.trim() || !personaRole.trim()}>Create persona</button></form></CardContent></Card>
        <OrgContextCard />
      </div>
      <div className="space-y-6">
        <Card id="pods" className="scroll-mt-5 border-[var(--color-border)] bg-white"><CardHeader><CardTitle className="text-[17px]">Delivery PODs</CardTitle></CardHeader><CardContent><div className="flex flex-wrap gap-2">{state.pods.map((item) => <button key={item.id} type="button" onClick={() => { setState((previous) => ({ ...previous, selectedPodId: item.id })); setError(''); }} className={`rounded-full border px-3 py-2 text-[11px] font-semibold ${item.id === pod.id ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>{item.name}</button>)}</div><div className="mt-5 rounded-xl bg-[var(--color-surface)] p-5"><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">{unit?.name} · {pod.personaIds.length} personas</p><h2 className="mt-2 font-[family-name:var(--font-heading)] text-[22px] font-semibold">{pod.useCase}</h2><p className="mt-2 text-[12px] leading-5 text-[var(--color-text-secondary)]">{pod.goal}</p><div className="mt-4 flex flex-wrap gap-1.5">{state.personas.filter((persona) => pod.personaIds.includes(persona.id)).map((persona) => <span key={persona.id} className="rounded-full border border-[var(--color-border)] bg-white px-2.5 py-1 text-[10px]">{persona.name}</span>)}</div></div><details className="mt-3 rounded-lg border border-[var(--color-border)] p-3"><summary className="cursor-pointer text-[11px] font-semibold">Edit POD roster</summary><div className="mt-3 grid gap-2 sm:grid-cols-2">{state.personas.map((persona) => <label key={persona.id} className="flex items-center gap-2 text-[11px]"><input type="checkbox" checked={pod.personaIds.includes(persona.id)} onChange={() => toggleActiveMember(persona.id)} />{persona.name} <span className="text-[var(--color-text-muted)]">({persona.role})</span></label>)}</div></details><form onSubmit={addPod} className="mt-6 border-t border-[var(--color-border)] pt-5"><p className="mb-4 text-[13px] font-semibold">Create another POD</p><div className="grid gap-3 sm:grid-cols-2"><div><label className={labelClass} htmlFor="pod-name">POD name</label><input id="pod-name" className={inputClass} value={podName} onChange={(event) => setPodName(event.target.value)} maxLength={100} placeholder="Client delivery POD" /></div><div><label className={labelClass} htmlFor="pod-unit">Org unit</label><select id="pod-unit" className={inputClass} value={podUnit} onChange={(event) => setPodUnit(event.target.value)}>{state.units.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div></div><label className={`${labelClass} mt-3`} htmlFor="pod-use-case">Use case</label><input id="pod-use-case" className={inputClass} value={podUseCase} onChange={(event) => setPodUseCase(event.target.value)} maxLength={300} placeholder="Launch a client self-service portal" /><label className={`${labelClass} mt-3`} htmlFor="pod-goal">Outcome</label><textarea id="pod-goal" className={inputClass} value={podGoal} onChange={(event) => setPodGoal(event.target.value)} maxLength={1200} rows={2} placeholder="What the POD must deliver and prove" /><p className="mb-2 mt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-dim)]">Assign personas</p><div className="grid gap-2 sm:grid-cols-2">{state.personas.map((persona) => <label key={persona.id} className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2 text-[11px]"><input type="checkbox" checked={podMembers.includes(persona.id)} onChange={() => setPodMembers((previous) => previous.includes(persona.id) ? previous.filter((id) => id !== persona.id) : [...previous, persona.id])} />{persona.name}</label>)}</div><button className={`${buttonClass} mt-4`} type="submit" disabled={!podName.trim() || !podUseCase.trim() || !podGoal.trim() || !podMembers.length}>Create POD</button></form></CardContent></Card>
        <Card id="execution" className={`border-[var(--color-border)] bg-white ${expanded ? 'fixed inset-2 z-40 overflow-auto shadow-2xl' : 'scroll-mt-5'}`}><CardHeader><div className="flex items-center justify-between gap-3"><CardTitle className="text-[17px]">Execute the factory</CardTitle><button type="button" aria-pressed={expanded} onClick={() => setExpanded(!expanded)} className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[11px] font-semibold">{expanded ? 'Exit full screen (Esc)' : 'Full screen'}</button></div></CardHeader><CardContent><p className="text-[12px] leading-5 text-[var(--color-text-secondary)]">Discovery, scope and architecture run once. The work is then broken into stories, and each story is designed by its assigned developer before security review and release. Run one step at a time.</p>{hosted && <p className="mt-3 rounded-lg bg-[var(--color-primary-bg)] p-3 text-[11px] leading-5 text-[var(--color-primary)]">This deployment runs each step on a hosted model, chosen in Settings. To run with Claude Code or Codex, start the app on your own machine with <code>yarn dev</code>.</p>}<SharedKeyNotice className="mt-3" /><div className="mt-4 flex flex-wrap items-end gap-3"><div className="min-w-[190px]"><label className={labelClass} htmlFor="harness">Agent harness</label><select id="harness" className={inputClass} value={hosted ? 'hosted' : pod.harness} disabled={hosted} onChange={(event) => updatePod({ harness: event.target.value as Pod['harness'] })}>{hosted && <option value="hosted">Hosted model</option>}<option value="claude">Claude Code</option><option value="codex">Codex CLI</option></select></div><span className="pb-2 text-[10px] text-[var(--color-text-muted)]">{hosted ? 'Hosted execution' : 'Local development execution'} · artifact only</span></div><div className="mt-5 flex gap-2" role="group" aria-label="Workflow view">{(['List', 'Kanban', 'Assign'] as const).map((item) => <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)} className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold ${view === item ? 'border-[var(--color-primary)] bg-[var(--color-primary-bg)] text-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>{item}</button>)}</div>{pod.stories && <p className="mt-4 text-[11px] font-semibold">{pod.stories.length} stories · {tasks.filter((task) => !isDone(pod, task.key)).length} runs left</p>}{Boolean(pod.droppedStories?.length) && <p className="mt-2 text-[11px] text-[var(--color-warning)]">The model proposed more than 10 stories. Not included: {pod.droppedStories!.join('; ')}. Create another POD for them, or reset this POD with a smaller scope.</p>}{view === 'Assign' ? <PodAssignBoard stages={tasks.map((task) => ({ key: task.key, title: task.title, ownerId: ownerOf(task)?.id ?? '', done: isDone(pod, task.key) }))} personas={roster} disabled={Boolean(running)} onAssign={(key, personaId) => updatePod({ assignees: { ...pod.assignees, [key]: personaId } })} /> : view === 'Kanban' ? <PodKanban cards={cards} onRun={(key) => void runTask(key)} /> : <PodTaskList flow={pod} tasks={tasks} ownerName={(task) => ownerOf(task)?.name} runningKey={runningKey} busy={Boolean(running)} hosted={hosted} onRun={(key) => void runTask(key)} onRemove={(storyId) => updatePod({ stories: pod.stories?.filter((story) => story.id !== storyId) })} />}{next ? <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" className={buttonClass} disabled={!ownerOf(next) || Boolean(running)} onClick={() => void runTask(next.key)}>{running ? `Running ${hosted ? 'hosted model' : pod.harness === 'claude' ? 'Claude Code' : 'Codex'}…` : `Run ${next.title} →`}</button>{!ownerOf(next) && <span className="text-[11px] text-[var(--color-warning)]">Add a {next.role} persona to this POD, or give the step to someone in the Assign view.</span>}</div> : <p className="mt-5 rounded-lg bg-[var(--color-success-bg)] p-3 text-[12px] font-semibold text-[var(--color-success)]">All handoffs are complete. Review the final release decision above.</p>}{runningKey && <WorkingRing title={tasks.find((task) => task.key === runningKey)?.title ?? ''} steps={steps} onStop={() => runAbort.current?.abort()} />}{insights.log.length > 0 && <TechInsights log={insights.log} live={runningKey ? insights.live : ''} />}{error && <p role="alert" className="mt-3 rounded-lg bg-[var(--color-primary-bg)] p-3 text-[11px] text-[var(--color-primary)]">{error}</p>}{pod.runs.length > 0 && <button type="button" onClick={exportZip} className={`${buttonClass} mr-4 mt-5`}>Export artifacts (.zip)</button>}{pod.runs.length > 0 && <button type="button" disabled={Boolean(running)} onClick={() => { updatePod({ runs: [], stories: undefined, droppedStories: undefined, assignees: undefined }); setError(''); }} className="mt-5 text-[11px] font-semibold text-[var(--color-text-secondary)] underline">Reset this POD run</button>}</CardContent></Card>
      </div>
    </div>
  </main>;
}
