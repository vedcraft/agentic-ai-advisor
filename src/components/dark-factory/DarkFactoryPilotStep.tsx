// SPDX-License-Identifier: Apache-2.0
// Stage 2 (Design): choose the two work areas to pilot.
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useDarkFactoryStore } from '@/store/dark-factory-store';
import { useScreenFields } from '@/store/screen-fields-store';
import { toggleTo } from '@/services/screen-fields';
import { DarkFactoryPersistence, saveDarkFactoryWorkspace } from './DarkFactoryPersistence';
import { DarkFactoryCopilot } from './DarkFactoryCopilot';
import { ArtifactHandoff } from './ArtifactHandoff';

const steps = ['Plan', 'Design', 'Build', 'Test', 'Deploy', 'Maintain'];

export function DarkFactoryPilotStep() {
  const router = useRouter();
  const { pilotCandidates, togglePilot, persistenceStatus } = useDarkFactoryStore();
  const [saved, setSaved] = useState(false);
  const selectedCount = pilotCandidates.filter((pilot) => pilot.selected).length;

  const titles = (items: typeof pilotCandidates) => items.map((pilot) => pilot.title);
  useScreenFields([{ id: 'pilots', label: 'Work areas in scope (exactly two)', value: titles(pilotCandidates.filter((pilot) => pilot.selected)), options: titles(pilotCandidates), multiple: true, set: (next: string[]) => {
    toggleTo(titles(pilotCandidates.filter((pilot) => pilot.selected)), next, (title) => togglePilot(pilotCandidates.find((pilot) => pilot.title === title)!.id));
    setSaved(false);
  } }]);

  const save = async () => {
    const persisted = await saveDarkFactoryWorkspace();
    setSaved(persisted);
    if (!persisted) return;

    useDarkFactoryStore.getState().setCurrentStep(3);
    const stepPersisted = await saveDarkFactoryWorkspace();
    if (stepPersisted) router.push('/software-ai-factory/controls');
  };

  return <main className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
    <DarkFactoryPersistence />
    <header className="border-b border-[#2A2A2A] bg-black px-5 py-4 text-white sm:px-8">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4">
        <div><p className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">AI Software Factory</p><p className="mt-1 font-[family-name:var(--font-heading)] text-[17px] font-semibold">Design · Scope</p></div>
        <div className="flex gap-2"><Link href="/software-ai-factory" className="rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold">Overview</Link><Link href="/" className="rounded-full border border-white/25 px-3.5 py-2 text-[10px] font-semibold">Dashboard</Link></div>
      </div>
    </header>
    <nav className="border-b border-[var(--color-border)] bg-white px-5 py-3 sm:px-8" aria-label="AI Software Factory journey steps"><ol className="mx-auto flex max-w-[1240px] gap-2 overflow-x-auto">{steps.map((step, index) => <li key={step} className="flex flex-1 max-sm:flex-none sm:min-w-[145px] items-center gap-2"><span className={`flex h-6 w-6 items-center justify-center rounded-full font-[family-name:var(--font-mono)] text-[9px] font-bold ${index < 2 ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] text-[var(--color-text-muted)]'}`}>{index === 0 ? '✓' : String(index + 1).padStart(2, '0')}</span><span className={`text-[10px] font-semibold ${index === 1 ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)] max-sm:sr-only'}`}>{step}</span></li>)}</ol></nav>
    <section className="mx-auto max-w-[1240px] px-5 py-9 sm:px-8">
      <div className="max-w-[760px]"><p className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Stage 2 of 6 · Design</p><h1 className="mt-2 font-[family-name:var(--font-heading)] text-[34px] font-semibold tracking-[-0.04em]">Define the design scope</h1><p className="mt-3 text-sm leading-6 text-[var(--color-text-secondary)]">Select two bounded work areas to carry into the requirements and design specification. Favor work that is verifiable, reproducible, and easy to roll back.</p></div>
      <div className="mt-7 grid gap-4 md:grid-cols-2">
        {pilotCandidates.map((pilot) => <Card key={pilot.id} className={`bg-white ${pilot.selected ? 'border-[var(--color-primary)] shadow-[0_6px_20px_rgba(var(--color-signal-rgb),0.07)]' : 'border-[var(--color-border)]'}`}>
          <CardHeader className="px-5"><div><CardDescription className="font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-primary)]">{pilot.workType}</CardDescription><CardTitle className="mt-2 text-base">{pilot.title}</CardTitle></div><button type="button" onClick={() => { togglePilot(pilot.id); setSaved(false); }} className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${pilot.selected ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] text-[var(--color-text-secondary)]'}`}>{pilot.selected ? 'In scope' : 'Include'}</button></CardHeader>
          <CardContent className="px-5"><p className="text-xs text-[var(--color-text-secondary)]">{pilot.repository}</p><div className="mt-4 grid grid-cols-3 gap-2 text-center"><Metric label="Verify" value={pilot.verifiability} /><Metric label="Reproduce" value={pilot.reproducibility} /><Metric label="Blast radius" value={pilot.blastRadius} inverse /></div></CardContent>
        </Card>)}
      </div>
      <ArtifactHandoff stage={2} />
      <div className="mt-7 flex flex-col gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:items-center sm:justify-between"><Link href="/software-ai-factory/charter" className="rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-center text-sm font-semibold">← Back to intent</Link><div className="flex items-center gap-3"><span className="text-xs text-[var(--color-text-muted)]">{selectedCount} in scope · Save status: {persistenceStatus}</span><button type="button" onClick={() => void save()} disabled={selectedCount !== 2 || persistenceStatus === 'saving'} className="rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-45">Next step →</button></div></div>
      {selectedCount !== 2 && <p className="mt-3 text-right text-xs text-[var(--color-warning)]">Include exactly two work areas in the first specification.</p>}
      {saved && <p className="mt-3 rounded-lg bg-[var(--color-success-bg)] p-3 text-sm text-[var(--color-success)]">Design scope saved.</p>}
    </section>
    <DarkFactoryCopilot />
  </main>;
}

function Metric({ label, value, inverse = false }: { label: string; value: number; inverse?: boolean }) {
  const favorable = inverse ? value <= 2 : value >= 4;
  return <div className="rounded-lg bg-[var(--color-surface)] p-2"><span className="block text-[9px] uppercase text-[var(--color-text-muted)]">{label}</span><strong className={`mt-1 block text-sm ${favorable ? 'text-[var(--color-success)]' : 'text-[var(--color-text-primary)]'}`}>{value}/5</strong></div>;
}
