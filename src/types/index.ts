// SPDX-License-Identifier: Apache-2.0
// === Domain Types ===

export interface MaturitySignal {
  framework: string;     // e.g. 'Gartner', 'AWS', 'Arsanjani', 'IDC', 'Agentic Engineering', 'AgentOps'
  levelName: string;     // What this framework calls the equivalent maturity stage
  keyIndicator: string;  // The specific indicator/criterion from that framework for this layer
}

export interface LayerOption {
  vendor: string;
  name: string;
  note: string;
  status: 'GA' | 'Preview' | 'Gap';
  category?: 'hyperscaler' | 'third-party';
}

export interface Layer {
  num: string;
  name: string;
  sub: string;
  best: string;
  gap: string;
  impact: string;
  rec: string;
  recText: string;
  lock: string;
  opts: LayerOption[];
  levelDescriptions?: string[];  // 5 entries matching LEVEL_LABELS: Not started, Ad-hoc, Defined, Managed, Optimized
  maturitySignals?: MaturitySignal[];
}

export type MemoryTypeId = 'short-term' | 'semantic' | 'episodic' | 'procedural';

export interface MemorySecondaryOption {
  id: string;
  label: string;
  detail: string;
}

export interface MemoryType {
  id: MemoryTypeId;
  shortLabel: string;
  label: string;
  tagline: string;
  description: string;
  example: string;
  /** e.g. "Context management technique" (short-term) or "Management style" (long-term types) */
  secondaryLabel: string;
  secondaryOptions: MemorySecondaryOption[];
  opts: LayerOption[];
}

// === ADR (Architecture Decision Record) Types ===

export type ADRStatus = 'Decided' | 'Proposed' | 'Open';
export type ADRImpact = 'High' | 'Medium' | 'Low';

export interface ADROption {
  id: string;
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  when: string;
  effort: 'Low' | 'Medium' | 'High';
}

export interface ADR {
  num: string;
  title: string;
  context: string;
  domain: string;
  layerRefs: string[];
  impact: ADRImpact;
  drivers: string[];
  options: ADROption[];
  defaultChoice: number;
  consequences: string;
  relatedAdrs?: string[];
}

export type ValueArea = 'Productivity' | 'Customer experience' | 'Business growth' | 'Marketing' | 'Security';
export type PriorityRating = 'Low' | 'Medium' | 'High';

export interface ResearchInsight {
  source: string;
  title: string;
  published: string;
  outlook: string;
  decisionRule: string;
  requirements: string[];
  sourceUrl: string;
}

export interface UseCaseDiscovery {
  rationale: string;
  priorityMatches: string[];
  origin: 'adapted-pattern' | 'new-opportunity';
  assumptionNotes: string[];
}

export interface UseCase {
  dept: string;
  valueArea: ValueArea;
  title: string;
  headline: string;
  kind: 'cost' | 'revenue';
  ftesShare?: number;
  capacityGain?: number;
  revShare?: number;
  revLift?: number;
  investBase: number;
  metricLabel: string;
  problem: string;
  signal: string;
  opportunity: string;
  steps: string[];
  /** Impact, alignment, reuse/extensibility */
  businessValue: PriorityRating;
  /** Accuracy, ease of adoption, speed to value */
  speed: PriorityRating;
  /** Tech fit, data readiness, risk tolerance */
  feasibility: PriorityRating;
  /** Optional analyst research kept separate from scenario-model outputs. */
  research?: ResearchInsight;
  /** Discovery metadata set by the agent-driven generation workflow. */
  discovery?: UseCaseDiscovery;
}

export interface IndustryPreset {
  levels: number[];
  tagline: string;
}

// === State Types ===

// Workspace tabs. Adding one touches several files: see docs/how-to.md.
export type TabId = 'case' | 'assess' | 'stack' | 'adr' | 'agents' | 'architecture' | 'summary';
export type AppPhase = 'intake' | 'advisor';
export type IntakeStep = 0 | 1 | 2;
export type CaseScope = 'Whole organization' | 'Single team';
export type JourneyMode = 'guided' | 'workspace';
export type JourneyStep = 1 | 2 | 3 | 4 | 5 | 6;
export type ProviderId = 'gateway' | 'openai' | 'azure-openai' | 'gemini' | 'bedrock';
export type RecommendationStatus = 'idle' | 'generating' | 'ready' | 'error' | 'fallback';

export type ProviderExecutionSettings =
  | { provider: 'gateway'; modelId: string; credential?: string }
  | { provider: 'openai'; modelId: string; credential?: string }
  | { provider: 'azure-openai'; modelId: string; credential?: string; resourceName?: string; endpoint?: string; apiVersion: string }
  | { provider: 'gemini'; modelId: string; credential?: string }
  | { provider: 'bedrock'; modelId: string; credential?: string; region?: string }
  ;

export interface ProviderOption {
  id: string;
  label: string;
  description?: string;
}

export interface JourneyAgentHandoff {
  title: string;
  purpose: string;
  inputs: string[];
  outputs: string[];
  status: 'planned';
}

export interface JourneyStepDefinition {
  id: JourneyStep;
  label: string;
  description: string;
  output: string;
  targetTab: TabId | null;
  requiresIntake: boolean;
  agent: JourneyAgentHandoff;
}

export interface FinancialAssumptions {
  revenue: number;
  ftes: number;
  loadedCost: number;
  adoption: number;
  ambition: 'Conservative' | 'Balanced' | 'Aggressive';
  confidence: 'Cautious' | 'Expected' | 'Confident';
}

export interface AppState {
  workspaceId?: string;
  workspaceHydrated?: boolean;
  workspaceSelectionRequired?: boolean;
  phase: AppPhase;
  intakeStep: IntakeStep;
  journeyMode: JourneyMode;
  journeyStep: JourneyStep;
  journeyVisited: JourneyStep[];
  journeyCompleted: boolean;
  journeyHydrated: boolean;
  /** Workshop decisions are kept with the scenario so the pilot brief can be
   * revisited alongside the architecture and business case. */
  orgName: string;
  organizationContext: string;
  industry: string;
  scope: CaseScope;
  currency: '$' | '€' | '£';
  activeTab: TabId;
  selectedItemIndex: number;
  assumptions: FinancialAssumptions;
  automateText: string;
  goalsText: string;
  constraintText: string;
  desiredUseCaseCount?: number;
  maturityLevels: number[];
  /** Ticked checklist statements by layer number. A layer without an entry has not been answered. */
  maturityScoring?: 'fractional';
  maturityChecks: Record<string, string[]>;
  /** Explicit No responses, distinguished from unanswered statements. */
  maturityNo: Record<string, string[]>;
  stackChoices: number[];
  extraFrameworks: number[];
  useCases: UseCase[];
  planIncluded: boolean[];
  memoryChoices: Record<MemoryTypeId, number>;
  memoryManagement: Record<MemoryTypeId, string>;
  /** Id from SANDBOX_OPTIONS, or empty when undecided. */
  sandboxChoice: string;
  adrChoices: number[];
  recommendationStatus: RecommendationStatus;
  recommendationNarrative: string;
  retrievedMemoryInsights: RetrievedMemoryInsight[];
  recommendationError: string | null;
  /** Input signature associated with the currently saved tailored portfolio. */
  portfolioInputSignature?: string | null;
  decisionTrace?: DecisionTrace | null;
  revealedUseCaseCount: number;
  showTechnicalDetails?: boolean;
  jevActivity?: JevActivity[];
  /** The intake as it was when "Edit inputs" was clicked, to undo the edit. Not saved. */
  inputsBeforeEdit?: IntakeInputs | null;
  /** Where the guided journey was opened from in the workspace, to go back there. Not saved. */
  journeyReturn?: Pick<AppState, 'activeTab' | 'selectedItemIndex' | 'intakeStep' | 'journeyStep' | 'journeyVisited' | 'journeyCompleted'> | null;
}

export type IntakeInputs = Pick<AppState, 'orgName' | 'organizationContext' | 'industry' | 'maturityLevels' | 'scope' | 'currency' | 'assumptions' | 'automateText' | 'goalsText' | 'constraintText' | 'desiredUseCaseCount'>;

export interface JevActivity {
  id: string;
  label: string;
  detail: string;
  createdAt: string;
  /** Sanitized System One state, questions, and typed answers for technical inspection. */
  trace?: { request: unknown; response: unknown };
  call?: Pick<DecisionCall, 'provider' | 'model' | 'usage'>;
}

// === Computed / Derived Types ===

export interface UseCaseMetrics {
  annualBenefit: number;
  yearOneInvest: number;
  paybackMonths: number;
  threeYearNpv: number;
  threeYearRoi: number;
  capacityFreed: number;
}

export interface PortfolioMetrics {
  totalAnnual: number;
  totalNpv: number;
  totalRoi: string;
  blendedPayback: string;
  capacityFreed: number;
}

// === Enterprise Platform Types ===

export type PlatformRadarRing = 'adopt' | 'trial' | 'assess' | 'caution';

export interface EnterprisePlatform {
  id: string;
  name: string;
  vendor: string;
  ring: PlatformRadarRing;
  bestFor: string[];
  pricingModel: string;
  pricingDetail: string;
  timeToProduction: string;
  languages: string[];
  openSource: boolean;
  license?: string;
  githubStars?: string;
  strengths: string[];
  limitations: string[];
  layerCoverage: string[];  // which of the 11 layers it covers (layer nums)
}

// === API Types (for future agent integration) ===

export interface AdvisorRequest {
  orgName: string;
  industry: string;
  scope: CaseScope;
  currency: '$' | '€' | '£';
  assumptions: FinancialAssumptions;
  desiredUseCaseCount?: number;
  businessContext: {
    organizationContext?: string;
    desiredAutomations: string;
    priorityOutcomes: string;
    constraints: string;
  };
}

export interface AdvisorGenerationRequest {
  advisor: AdvisorRequest;
  execution: ProviderExecutionSettings;
}

export interface DecisionCandidateTrace {
  title: string;
  priorityAlignment: number;
  constraintCompatibility: number;
  automationSuitability: number;
  confidence: number;
  compositeScore: number;
  selected: boolean;
}

export interface DecisionCall {
  stage: 'reference-ranking' | 'generated-ranking';
  /** Provider/model family; existing traces may use `typesafe`. */
  provider: string;
  model: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens?: number;
    /** Present only when the provider returns a monetary usage value. */
    costUsd?: number;
    /** Measured around the decision-model request by this application. */
    latencyMs?: number;
  };
  intake: {
    primaryObjective: string;
    primaryObjectiveConfidence: number;
    constraints: Record<string, number>;
  };
  candidates: DecisionCandidateTrace[];
}

export interface DecisionTrace {
  provider: string;
  calls: DecisionCall[];
}

/** @deprecated Use the provider-neutral Decision* names. */
export type TypeSafeCandidateTrace = DecisionCandidateTrace;
/** @deprecated Use the provider-neutral Decision* names. */
export type TypeSafeDecisionCall = DecisionCall;
/** @deprecated Use the provider-neutral DecisionTrace name. */
export type TypeSafeDecisionTrace = DecisionTrace;

export interface AdvisorRecommendation {
  schemaVersion: '1.0';
  useCases: UseCase[];
  suggestedPlan: boolean[];
  narrative: string;
  decisionTrace?: DecisionTrace;
  memoryInsights?: RetrievedMemoryInsight[];
  jevActivity?: Array<Pick<JevActivity, 'label' | 'detail'>>;
}

export interface RetrievedMemoryInsight {
  id: string;
  text: string;
  score?: number;
}

export interface AdvisorResponse {
  success: boolean;
  data?: AdvisorRecommendation;
  error?: string;
}

// Re-export architecture types
export type { ArchLayer, ArchOption, ArchSelection, ArchGap, GapStatus } from './architecture';

export interface SandboxOption {
  id: string;
  name: string;
  group: string;
  isolation: string;
  runs: string;
  strength: string;
  watch: string;
  /** Ids from SANDBOX_NEEDS. */
  needs: string[];
  url: string;
}
