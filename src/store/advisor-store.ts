// SPDX-License-Identifier: Apache-2.0
// Main advisor state (Zustand). Adding a field touches several files: see docs/how-to.md.
import { FRAMEWORK_LAYER } from '@/services/calculations';
import { create } from 'zustand';
import type { AdvisorRecommendation, AppPhase, AppState, CaseScope, FinancialAssumptions, IntakeStep, JourneyStep, JevActivity, MemoryTypeId, RetrievedMemoryInsight, TabId } from '@/types';
import { ADRS, INDUSTRY_PRESETS, LAYERS, REFERENCE_USE_CASES } from '@/data';
import { checklistLevel, upgradeChecklistLevel } from '@/services/maturity-checklist';
import { advanceJourneyState, backJourneyState, exitJourneyState, finishJourneyState, setJourneyStepState, startJourneyState } from '@/services/journey-state';
import { recommendationStarted, recommendationSucceeded, recommendationFailed, applyReferenceFallback } from '@/services/recommendation-state';

interface AdvisorActions {
  toggleTechnicalDetails: () => void;
  recordJevActivity: (activity: Omit<JevActivity, 'id' | 'createdAt'>) => void;
  hydrateWorkspace: (workspaceId: string, snapshot: Partial<AppState>) => void;
  requireWorkspaceSelection: (required: boolean) => void;
  resetForNewWorkspace: () => void;
  setPhase: (phase: AppPhase) => void;
  setIntakeStep: (step: IntakeStep) => void;
  hydrateJourney: (completed: boolean) => void;
  startJourney: (fromWorkspace?: boolean) => void;
  cancelJourney: () => void;
  exitJourney: () => void;
  setJourneyStep: (step: JourneyStep) => void;
  advanceJourney: () => void;
  backJourney: () => void;
  finishJourney: () => void;
  markJourneyVisited: (step: JourneyStep) => void;
  setTab: (tab: TabId) => void;
  setSelectedItem: (index: number) => void;
  setOrgName: (name: string) => void;
  setOrganizationContext: (context: string) => void;
  setIndustry: (industry: string) => void;
  setScope: (scope: CaseScope) => void;
  setCurrency: (currency: '$' | '€' | '£') => void;
  updateAssumptions: (partial: Partial<FinancialAssumptions>) => void;
  setAutomateText: (text: string) => void;
  setGoalsText: (text: string) => void;
  setConstraintText: (text: string) => void;
  setDesiredUseCaseCount: (count: number) => void;
  setMaturityLevel: (layerIndex: number, level: number) => void;
  /** Saves a layer's checklist answers and sets its level from them. Null clears the answers and restores the industry value. */
  setMaturityChecks: (layerIndex: number, checked: string[] | null, negative?: string[]) => void;
  setStackChoice: (layerIndex: number, optionIndex: number) => void;
  toggleFramework: (optionIndex: number) => void;
  setFrameworks: (optionIndexes: number[]) => void;
  setMemoryChoice: (typeId: MemoryTypeId, optionIndex: number) => void;
  setMemoryManagement: (typeId: MemoryTypeId, optionId: string) => void;
  setSandboxChoice: (sandboxId: string) => void;
  setAdrChoice: (adrIndex: number, optionIndex: number) => void;
  togglePlanItem: (useCaseIndex: number) => void;
  resetToIndustryPreset: (industry: string) => void;
  buildAdvisor: () => void;
  editInputs: () => void;
  restoreInputs: () => void;
  cancelEditInputs: () => void;
  startRecommendation: () => void;
  completeRecommendation: (recommendation: AdvisorRecommendation) => void;
  failRecommendation: (error: string) => void;
  setRetrievedMemoryInsights: (insights: RetrievedMemoryInsight[]) => void;
  fallbackToReference: () => void;
  revealNextUseCase: () => void;
  resetRevealedCount: () => void;
}

type AdvisorStore = AppState & AdvisorActions;

export const useAdvisorStore = create<AdvisorStore>((set) => ({
  // State
  // New visitors begin in the guided journey. AdvisorShell hydrates this mode
  // from browser completion metadata before rendering either experience.
  workspaceId: undefined,
  workspaceHydrated: false,
  workspaceSelectionRequired: false,
  phase: 'intake',
  intakeStep: 0,
  journeyMode: 'guided',
  journeyStep: 1,
  journeyVisited: [],
  journeyCompleted: false,
  journeyHydrated: false,
  orgName: 'Your Enterprise',
  organizationContext: '',
  industry: 'Generic',
  scope: 'Whole organization',
  currency: '$',
  activeTab: 'case',
  selectedItemIndex: 0,
  assumptions: {
    revenue: 500,
    ftes: 200,
    loadedCost: 95,
    adoption: 6,
    ambition: 'Balanced',
    confidence: 'Expected',
  },
  automateText: '',
  goalsText: '',
  constraintText: '',
  desiredUseCaseCount: 6,
  maturityLevels: [3, 2, 2, 3, 2, 2, 1, 3, 2, 2, 3],
  maturityScoring: 'fractional', maturityChecks: {}, maturityNo: {},
  stackChoices: Array(11).fill(0),
  extraFrameworks: [],
  useCases: [...REFERENCE_USE_CASES],
  planIncluded: REFERENCE_USE_CASES.map(() => true),
  memoryChoices: { 'short-term': 0, semantic: 0, episodic: 0, procedural: 0 },
  memoryManagement: { 'short-term': 'context-pinning', semantic: 'implicit', episodic: 'implicit', procedural: 'explicit' },
  sandboxChoice: '',
  adrChoices: ADRS.map((adr) => adr.defaultChoice),
  recommendationStatus: 'idle',
  recommendationNarrative: '',
  retrievedMemoryInsights: [],
  recommendationError: null,
  portfolioInputSignature: null,
  decisionTrace: null,
  revealedUseCaseCount: 0,
  showTechnicalDetails: false,
  jevActivity: [],

  // Actions
  toggleTechnicalDetails: () => set((state) => ({ showTechnicalDetails: !state.showTechnicalDetails })),
  recordJevActivity: (activity) => set((state) => ({ jevActivity: [...(state.jevActivity ?? []), { ...activity, id: crypto.randomUUID(), createdAt: new Date().toISOString() }].slice(-20) })),
  hydrateWorkspace: (workspaceId, snapshot) => set({
    ...snapshot,
    inputsBeforeEdit: null,
    journeyReturn: null,
    // Choices are stored by position. ADRs added since the workspace was saved stay open until the user decides.
    ...(snapshot.adrChoices && { adrChoices: ADRS.map((_, index) => snapshot.adrChoices?.[index] ?? -1) }),
    // Workspaces saved before the sandbox catalog have no choice; do not keep the previous workspace's.
    sandboxChoice: snapshot.sandboxChoice ?? '',
    extraFrameworks: snapshot.extraFrameworks ?? [],
    maturityScoring: 'fractional',
    ...(!snapshot.maturityScoring && snapshot.maturityLevels && {
      maturityLevels: snapshot.maturityLevels.map((level, index) => {
        const num = LAYERS[index]?.num;
        const checked = snapshot.maturityChecks?.[num];
        return checked ? upgradeChecklistLevel(num, checked, level) : level;
      }),
    }),
    maturityChecks: snapshot.maturityChecks ?? {},
    maturityNo: snapshot.maturityNo ?? {},
    workspaceId,
    workspaceHydrated: true,
    workspaceSelectionRequired: false,
    journeyHydrated: true,
  }),
  requireWorkspaceSelection: (workspaceSelectionRequired) => set({ workspaceHydrated: true, workspaceSelectionRequired }),
  // Keep these values in step with the initial state above.
  resetForNewWorkspace: () => set({
    inputsBeforeEdit: null,
    workspaceId: undefined,
    workspaceHydrated: true,
    workspaceSelectionRequired: false,
    phase: 'intake', intakeStep: 0, journeyMode: 'guided', journeyStep: 1, journeyVisited: [], journeyCompleted: false, journeyHydrated: true,
    orgName: 'Your Enterprise', organizationContext: '', industry: 'Generic', scope: 'Whole organization', currency: '$', activeTab: 'case', selectedItemIndex: 0,
    assumptions: { revenue: 500, ftes: 200, loadedCost: 95, adoption: 6, ambition: 'Balanced', confidence: 'Expected' },
    automateText: '', goalsText: '', constraintText: '', desiredUseCaseCount: 6,
    maturityLevels: [3, 2, 2, 3, 2, 2, 1, 3, 2, 2, 3], maturityScoring: 'fractional', maturityChecks: {}, maturityNo: {}, stackChoices: Array(11).fill(0), extraFrameworks: [], useCases: [...REFERENCE_USE_CASES], planIncluded: REFERENCE_USE_CASES.map(() => true),
    memoryChoices: { 'short-term': 0, semantic: 0, episodic: 0, procedural: 0 }, memoryManagement: { 'short-term': 'context-pinning', semantic: 'implicit', episodic: 'implicit', procedural: 'explicit' },
    sandboxChoice: '',
    adrChoices: ADRS.map((adr) => adr.defaultChoice),
    recommendationStatus: 'idle', recommendationNarrative: '', retrievedMemoryInsights: [], recommendationError: null, portfolioInputSignature: null, decisionTrace: null, revealedUseCaseCount: 0,
  }),
  setPhase: (phase) => set({ phase }),
  setIntakeStep: (intakeStep) => set({ intakeStep }),
  hydrateJourney: (completed) => set({
    journeyHydrated: true,
    journeyCompleted: completed,
    journeyMode: completed ? 'workspace' : 'guided',
    journeyStep: completed ? 6 : 1,
    phase: completed ? 'advisor' : 'intake',
    activeTab: completed ? 'summary' : 'case',
  }),
  // The detail views share one selected index, but their catalogs have
  // different lengths (for example, ADRs have more entries than stack
  // layers). Reset it whenever the guided journey changes screens so an ADR
  // index can never leave the stack detail with no valid layer to render.
  startJourney: (fromWorkspace = false) => set((state) => ({
    ...startJourneyState(state), intakeStep: 0, selectedItemIndex: 0, inputsBeforeEdit: null,
    journeyReturn: fromWorkspace ? { activeTab: state.activeTab, selectedItemIndex: state.selectedItemIndex, intakeStep: state.intakeStep, journeyStep: state.journeyStep, journeyVisited: state.journeyVisited, journeyCompleted: state.journeyCompleted } : null,
  })),
  cancelJourney: () => set((state) => ({ ...exitJourneyState(state), ...state.journeyReturn, journeyReturn: null })),
  exitJourney: () => set((state) => exitJourneyState(state)),
  setJourneyStep: (step) => set((state) => ({ ...setJourneyStepState(state, step), selectedItemIndex: 0 })),
  advanceJourney: () => set((state) => ({ ...advanceJourneyState(state), selectedItemIndex: 0 })),
  backJourney: () => set((state) => ({ ...backJourneyState(state), selectedItemIndex: 0 })),
  finishJourney: () => set((state) => finishJourneyState(state)),
  markJourneyVisited: (step) => set((state) => ({
    journeyVisited: state.journeyVisited.includes(step) ? state.journeyVisited : [...state.journeyVisited, step],
  })),
  setTab: (tab) => set({ activeTab: tab, selectedItemIndex: 0 }),
  setSelectedItem: (index) => set({ selectedItemIndex: index }),
  setOrgName: (name) => set({ orgName: name }),
  setOrganizationContext: (organizationContext) => set({ organizationContext }),
  setIndustry: (industry) => set((state) => {
    const preset = INDUSTRY_PRESETS[industry];
    return {
      industry,
      // A layer with checklist answers keeps its level, including one set by hand.
      maturityLevels: preset ? preset.levels.map((level, index) => state.maturityChecks[LAYERS[index].num] ? state.maturityLevels[index] : level) : state.maturityLevels,
    };
  }),
  setScope: (scope) => set({ scope }),
  setCurrency: (currency) => set({ currency }),
  updateAssumptions: (partial) => set((state) => ({
    assumptions: { ...state.assumptions, ...partial },
  })),
  setAutomateText: (automateText) => set({ automateText }),
  setGoalsText: (goalsText) => set({ goalsText }),
  setConstraintText: (constraintText) => set({ constraintText }),
  setDesiredUseCaseCount: (desiredUseCaseCount) => set({
    desiredUseCaseCount: Math.max(3, Math.min(12, Math.round(desiredUseCaseCount))),
  }),
  setMaturityLevel: (layerIndex, level) => set((state) => {
    const levels = [...state.maturityLevels];
    levels[layerIndex] = level;
    return { maturityLevels: levels };
  }),
  setMaturityChecks: (layerIndex, checked, negative) => set((state) => {
    const { num } = LAYERS[layerIndex];
    const levels = [...state.maturityLevels];
    const maturityChecks = { ...state.maturityChecks };
    const maturityNo = { ...state.maturityNo };
    if (checked) {
      // Unchecking an existing Yes in Simple records No. Advanced also supports clearing one answer.
      const no = negative ?? [...(maturityNo[num] ?? []), ...(maturityChecks[num] ?? [])];
      maturityNo[num] = no.filter(id => !checked.includes(id));
      maturityChecks[num] = checked;
      levels[layerIndex] = checklistLevel(num, checked);
    } else {
      delete maturityChecks[num];
      delete maturityNo[num];
      levels[layerIndex] = INDUSTRY_PRESETS[state.industry]?.levels[layerIndex] ?? levels[layerIndex];
    }
    return { maturityChecks, maturityNo, maturityLevels: levels };
  }),
  setStackChoice: (layerIndex, optionIndex) => set((state) => {
    const choices = [...state.stackChoices];
    choices[layerIndex] = optionIndex;
    if (layerIndex !== FRAMEWORK_LAYER) return { stackChoices: choices };
    return { stackChoices: choices, extraFrameworks: state.extraFrameworks.filter((index) => index !== optionIndex) };
  }),
  setFrameworks: (optionIndexes) => set((state) => {
    if (!optionIndexes.length) return {};
    const choices = [...state.stackChoices];
    if (!optionIndexes.includes(choices[FRAMEWORK_LAYER])) choices[FRAMEWORK_LAYER] = optionIndexes[0];
    return { stackChoices: choices, extraFrameworks: optionIndexes.filter((index) => index !== choices[FRAMEWORK_LAYER]) };
  }),
  toggleFramework: (optionIndex) => set((state) => {
    const primary = state.stackChoices[FRAMEWORK_LAYER];
    const extras = state.extraFrameworks;
    if (extras.includes(optionIndex)) return { extraFrameworks: extras.filter((index) => index !== optionIndex) };
    if (optionIndex !== primary) return { extraFrameworks: [...extras, optionIndex] };
    // Removing the primary promotes the next pick; the last one stays selected.
    if (!extras.length) return {};
    const choices = [...state.stackChoices];
    choices[FRAMEWORK_LAYER] = extras[0];
    return { stackChoices: choices, extraFrameworks: extras.slice(1) };
  }),
  setMemoryChoice: (typeId, optionIndex) => set((state) => ({
    memoryChoices: { ...state.memoryChoices, [typeId]: optionIndex },
  })),
  setMemoryManagement: (typeId, optionId) => set((state) => ({
    memoryManagement: { ...state.memoryManagement, [typeId]: optionId },
  })),
  setSandboxChoice: (sandboxChoice) => set({ sandboxChoice }),
  setAdrChoice: (adrIndex, optionIndex) => set((state) => {
    const choices = [...state.adrChoices];
    choices[adrIndex] = optionIndex;
    return { adrChoices: choices };
  }),
  togglePlanItem: (useCaseIndex) => set((state) => {
    const plan = [...state.planIncluded];
    plan[useCaseIndex] = !plan[useCaseIndex];
    return { planIncluded: plan };
  }),
  resetToIndustryPreset: (industry) => set(() => {
    const preset = INDUSTRY_PRESETS[industry];
    return preset ? { maturityLevels: [...preset.levels] } : {};
  }),
  buildAdvisor: () => set({ inputsBeforeEdit: null, phase: 'advisor', activeTab: 'case', selectedItemIndex: 0 }),
  editInputs: () => set(({ orgName, organizationContext, industry, maturityLevels, scope, currency, assumptions, automateText, goalsText, constraintText, desiredUseCaseCount }) => ({
    phase: 'intake', intakeStep: 0, journeyMode: 'workspace',
    inputsBeforeEdit: { orgName, organizationContext, industry, maturityLevels, scope, currency, assumptions, automateText, goalsText, constraintText, desiredUseCaseCount },
  })),
  restoreInputs: () => set((state) => state.inputsBeforeEdit ?? {}),
  // Back to the tab that was open, which editInputs leaves unchanged.
  cancelEditInputs: () => set((state) => state.inputsBeforeEdit ? { ...state.inputsBeforeEdit, inputsBeforeEdit: null, phase: 'advisor' } : {}),
  startRecommendation: () => set((state) => recommendationStarted(state)),
  completeRecommendation: (recommendation) => set((state) => recommendationSucceeded(state, recommendation)),
  failRecommendation: (error) => set((state) => recommendationFailed(state, error)),
  setRetrievedMemoryInsights: (retrievedMemoryInsights) => set({ retrievedMemoryInsights }),
  fallbackToReference: () => set((state) => applyReferenceFallback(state, REFERENCE_USE_CASES)),
  revealNextUseCase: () => set((state) => ({ revealedUseCaseCount: state.revealedUseCaseCount + 1 })),
  resetRevealedCount: () => set({ revealedUseCaseCount: 0 }),
}));
