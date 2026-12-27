// SPDX-License-Identifier: Apache-2.0
// Software factory state and its saved snapshot.
import { create } from 'zustand';
import type { DarkFactorySnapshot, FactoryAutonomyLevel, FactoryCharterAssessment, FactoryJourneyStep, FactoryJevStatus, FactoryPersistenceStatus, FactoryUseCaseContext } from '@/types/dark-factory';
import type { RetrievedMemoryInsight } from '@/types';

interface DarkFactoryState extends DarkFactorySnapshot {
  workspaceId?: string;
  hydrated: boolean;
  persistenceStatus: FactoryPersistenceStatus;
  jevStatus: FactoryJevStatus;
  jevError: string | null;
  hydrate: (workspaceId: string, snapshot: Partial<DarkFactorySnapshot>) => void;
  setWorkspaceId: (workspaceId: string) => void;
  setPersistenceStatus: (status: FactoryPersistenceStatus) => void;
  setCurrentStep: (step: FactoryJourneyStep) => void;
  setOrganizationName: (value: string) => void;
  setOutcome: (value: string) => void;
  setSponsor: (value: string) => void;
  setScope: (value: string) => void;
  setAutonomy: (value: FactoryAutonomyLevel) => void;
  toggleConstraint: (value: string) => void;
  setSuccessMeasure: (value: string) => void;
  setBuildPlan: (value: string) => void;
  setPlannedFiles: (value: string) => void;
  setProofTests: (value: string) => void;
  toggleBuildGuardrail: (value: string) => void;
  setSelectedUseCase: (useCase: FactoryUseCaseContext | null) => void;
  startJev: () => void;
  completeJev: (assessment: FactoryCharterAssessment) => void;
  failJev: (error: string) => void;
  setMemoryInsights: (insights: RetrievedMemoryInsight[]) => void;
  togglePilot: (pilotId: string) => void;
  loadIllustrativeExample: () => void;
}

export const DEFAULT_DARK_FACTORY_SNAPSHOT: DarkFactorySnapshot = {
  currentStep: 1,
  organizationName: 'Your Enterprise',
  outcome: '',
  sponsor: '',
  scope: 'Engineering software delivery',
  autonomy: 'L4',
  constraints: ['Human release approval'],
  successMeasure: '',
  buildPlan: '',
  plannedFiles: '',
  proofTests: '',
  buildGuardrails: ['Tests must pass before review', 'Protected paths require approval'],
  selectedUseCase: null,
  charterAssessment: null,
  memoryInsights: [],
  pilotCandidates: [
    { id: 'dependency-updates', title: 'Dependency updates', workType: 'Maintenance', repository: 'Shared application repository', verifiability: 5, reproducibility: 5, blastRadius: 2, selected: true },
    { id: 'test-expansion', title: 'Test coverage expansion', workType: 'Quality engineering', repository: 'Core service repository', verifiability: 5, reproducibility: 4, blastRadius: 1, selected: true },
    { id: 'api-adapters', title: 'API adapter delivery', workType: 'Feature slice', repository: 'Integration repository', verifiability: 4, reproducibility: 4, blastRadius: 3, selected: false },
    { id: 'legacy-migration', title: 'Legacy framework migration', workType: 'Modernization', repository: 'Legacy application repository', verifiability: 3, reproducibility: 3, blastRadius: 4, selected: false },
  ],
};

export const useDarkFactoryStore = create<DarkFactoryState>((set) => ({
  ...DEFAULT_DARK_FACTORY_SNAPSHOT,
  workspaceId: undefined,
  hydrated: false,
  persistenceStatus: 'loading',
  jevStatus: 'idle',
  jevError: null,
  hydrate: (workspaceId, snapshot) => set({ ...DEFAULT_DARK_FACTORY_SNAPSHOT, ...snapshot, workspaceId, hydrated: true, persistenceStatus: 'saved' }),
  setWorkspaceId: (workspaceId) => set({ workspaceId, hydrated: true, persistenceStatus: 'saved' }),
  setPersistenceStatus: (persistenceStatus) => set({ persistenceStatus }),
  setCurrentStep: (currentStep) => set({ currentStep }),
  setOrganizationName: (organizationName) => set({ organizationName }),
  setOutcome: (outcome) => set({ outcome, charterAssessment: null }),
  setSponsor: (sponsor) => set({ sponsor, charterAssessment: null }),
  setScope: (scope) => set({ scope, charterAssessment: null }),
  setAutonomy: (autonomy) => set({ autonomy, charterAssessment: null }),
  toggleConstraint: (value) => set((state) => ({ constraints: state.constraints.includes(value) ? state.constraints.filter((item) => item !== value) : [...state.constraints, value], charterAssessment: null })),
  setSuccessMeasure: (successMeasure) => set({ successMeasure, charterAssessment: null }),
  setBuildPlan: (buildPlan) => set({ buildPlan }),
  setPlannedFiles: (plannedFiles) => set({ plannedFiles }),
  setProofTests: (proofTests) => set({ proofTests }),
  toggleBuildGuardrail: (value) => set((state) => ({ buildGuardrails: state.buildGuardrails.includes(value) ? state.buildGuardrails.filter((item) => item !== value) : [...state.buildGuardrails, value] })),
  setSelectedUseCase: (selectedUseCase) => set({ selectedUseCase }),
  startJev: () => set({ jevStatus: 'evaluating', jevError: null }),
  completeJev: (charterAssessment) => set({ charterAssessment, jevStatus: 'ready', jevError: null }),
  failJev: (jevError) => set({ jevStatus: 'error', jevError }),
  setMemoryInsights: (memoryInsights) => set({ memoryInsights }),
  togglePilot: (pilotId) => set((state) => ({ pilotCandidates: state.pilotCandidates.map((pilot) => pilot.id === pilotId ? { ...pilot, selected: !pilot.selected } : pilot) })),
  loadIllustrativeExample: () => set((state) => ({
    organizationName: 'Northstar Commerce',
    outcome: 'Reduce integration incident resolution time from four hours to under 30 minutes by detecting failures early, proposing safe remediation, and routing only material decisions to an engineer.',
    sponsor: 'VP Engineering & Reliability',
    scope: 'Integration platform · checkout, order, and inventory event flows',
    autonomy: 'L4',
    constraints: ['Private network / VPC', 'Human release approval', 'Cost ceiling'],
    successMeasure: 'Over 90 days: reduce mean time to resolve integration incidents by 75%, keep false remediation proposals below 5%, and require a named approver for every production action.',
    selectedUseCase: {
      title: 'Integration reliability copilot',
      department: 'Platform engineering',
      problem: 'Integration failures are detected late and responders spend hours correlating logs, traces, queues, and recent deployment history before they can isolate a safe next action.',
      opportunity: 'A governed reliability copilot monitors integration health, assembles evidence across observability systems, diagnoses likely failure classes, and proposes or executes pre-approved remediation through controlled routes.',
      steps: [
        'Detect a control-band breach in error rate, queue age, or delivery latency.',
        'Correlate traces, logs, deployment history, and runbook evidence in a read-only sandbox.',
        'Classify the failure and produce a proposed remediation with confidence and blast-radius assessment.',
        'Open a pull request or request named approval before any production-affecting action.',
        'Verify recovery, attach evidence to the incident record, and add the case to the evaluation suite.',
      ],
    },
    pilotCandidates: state.pilotCandidates.map((pilot) => ({ ...pilot, selected: pilot.id === 'api-adapters' || pilot.id === 'test-expansion' })),
    buildPlan: '1. Add a read-only integration-health collector for error rate, queue age, and deployment correlation.\n2. Add a diagnosis workflow that groups evidence by failure class and assigns a confidence score.\n3. Implement a remediation proposal that can only open a pull request or invoke an approved staging runbook.\n4. Require named release approval before any production action.\n5. Record the verdict, evidence links, and recovery result in the incident record.',
    plannedFiles: 'src/services/integration-health.ts\nsrc/services/diagnose-integration.ts\nsrc/app/api/integrations/triage/route.ts\nsrc/components/IntegrationIncidentCard.tsx\ntests/integration-health.test.ts\ntests/triage-route.test.ts\n.github/workflows/integration-evals.yml\n.claude/hooks/production-gate.sh',
    proofTests: 'Unit: classify timeout, authentication, schema, and downstream-service failure signatures.\nIntegration: triage route returns evidence, confidence, and an approved action boundary.\nEnd-to-end: a breached queue-age band produces a pull-request proposal, never a direct production change.\nVisual: incident card shows the control signal, evidence sources, and named approval requirement.\nRegression: replay the initial integration incident as a permanent evaluation case.',
    buildGuardrails: ['Tests must pass before review', 'Protected paths require approval', 'Secrets must not enter the diff', 'Formatting and linting run after edits', 'Production changes require a release approval'],
  })),
}));

export function darkFactorySnapshot(): DarkFactorySnapshot {
  const state = useDarkFactoryStore.getState();
  return {
    currentStep: state.currentStep,
    organizationName: state.organizationName,
    outcome: state.outcome,
    sponsor: state.sponsor,
    scope: state.scope,
    autonomy: state.autonomy,
    constraints: state.constraints,
    successMeasure: state.successMeasure,
    buildPlan: state.buildPlan,
    plannedFiles: state.plannedFiles,
    proofTests: state.proofTests,
    buildGuardrails: state.buildGuardrails,
    selectedUseCase: state.selectedUseCase,
    charterAssessment: state.charterAssessment,
    memoryInsights: state.memoryInsights,
    pilotCandidates: state.pilotCandidates,
  };
}
