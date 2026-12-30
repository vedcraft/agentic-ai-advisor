// SPDX-License-Identifier: Apache-2.0
// Decides what /workspace shows: guided journey, intake, or the tabbed workspace. Register new tabs here.
'use client';

import { useEffect } from 'react';
import type { TabId } from '@/types';
import { useAdvisorStore } from '@/store/advisor-store';
import { Header } from './Header';
import { AssumptionsStrip } from './AssumptionsStrip';
import { Sidebar } from './Sidebar';
import { IntakeWizard } from './IntakeWizard';
import { BusinessCaseWorkspace } from '@/components/tabs/BusinessCaseWorkspace';
import { AssessDetail } from '@/components/tabs/AssessDetail';
import { StackDetail } from '@/components/tabs/StackDetail';
import { ADRWorkspace } from '@/components/tabs/ADRWorkspace';
import { ExecSummary } from '@/components/tabs/ExecSummary';
import { ArchitectureDetail } from '@/components/tabs/ArchitectureDetail';
import { JourneyPersistence } from './JourneyPersistence';
import { WorkspacePersistence } from './WorkspacePersistence';
import { AdvisorCopilot } from './AdvisorCopilot';
import { TechnicalDetailsPanel } from './TechnicalDetailsPanel';
import { GuidedJourney } from './GuidedJourney';

export function AdvisorShell({ initialTab, startUseCaseJourney = false }: { initialTab?: TabId; startUseCaseJourney?: boolean }) {
  const setTab = useAdvisorStore((s) => s.setTab);
  const exitJourney = useAdvisorStore((s) => s.exitJourney);
  const hydrated = useAdvisorStore((s) => s.journeyHydrated);
  useEffect(() => { if (initialTab && hydrated) { exitJourney(); setTab(initialTab); } }, [initialTab, hydrated, exitJourney, setTab]);
  const phase = useAdvisorStore((s) => s.phase);
  const journeyMode = useAdvisorStore((s) => s.journeyMode);
  const journeyHydrated = useAdvisorStore((s) => s.journeyHydrated);
  const activeTab = useAdvisorStore((s) => s.activeTab);
  const isSummary = activeTab === 'summary';
  const isAdr = activeTab === 'adr';
  const isCase = activeTab === 'case';

  if (!journeyHydrated) return <><JourneyPersistence /><WorkspacePersistence initialTab={initialTab} startUseCaseJourney={startUseCaseJourney} /><div className="flex h-[calc(100dvh-3.5rem)] items-center justify-center bg-[var(--color-background)]" aria-busy="true"><span className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-label)]">Loading advisor</span></div></>;
  if (journeyMode === 'guided') return <><JourneyPersistence /><WorkspacePersistence initialTab={initialTab} startUseCaseJourney={startUseCaseJourney} /><GuidedJourney /><AdvisorCopilot /></>;

  if (phase === 'intake') {
    return (
      <><JourneyPersistence /><WorkspacePersistence initialTab={initialTab} startUseCaseJourney={startUseCaseJourney} /><div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden bg-[var(--color-background)] text-[var(--color-text-primary)]">
        <IntakeWizard />
      </div><AdvisorCopilot /></>
    );
  }

  return (
    <><JourneyPersistence /><WorkspacePersistence initialTab={initialTab} startUseCaseJourney={startUseCaseJourney} /><div className="flex flex-col h-[calc(100dvh-3.5rem)] overflow-hidden">
      <Header />
      <TechnicalDetailsPanel />
      {isCase && <AssumptionsStrip />}

      {isSummary ? (
        <ExecSummary />
      ) : isCase ? (
        <main className="flex-1 min-h-0 overflow-y-auto bg-[var(--color-background)]">
          <BusinessCaseWorkspace />
        </main>
      ) : isAdr ? (
        <main className="flex-1 min-h-0 overflow-y-auto bg-[var(--color-background)]">
          <ADRWorkspace />
        </main>
      ) : (
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-y-auto md:overflow-visible">
          <Sidebar />
          <main className="flex-none md:flex-1 md:overflow-y-auto min-w-0 bg-[var(--color-background)]">
            {activeTab === 'assess' && <AssessDetail />}
            {activeTab === 'stack' && <StackDetail />}
            {activeTab === 'architecture' && <ArchitectureDetail />}
          </main>
        </div>
      )}
    </div><AdvisorCopilot /></>
  );
}
