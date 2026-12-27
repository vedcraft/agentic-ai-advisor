// SPDX-License-Identifier: Apache-2.0
// The demo account's scenario: a fictitious wealth management firm. Data only; no feature depends on it.
import { DEFAULT_DARK_FACTORY_SNAPSHOT } from '@/store/dark-factory-store';
import type { DarkFactorySnapshot } from '@/types/dark-factory';
import type { AppState, FinancialAssumptions, UseCase } from '@/types';
import recorded from './recorded.json';

export const ORG = 'Acme Wealth Partners';

export const CONTEXT = 'Fictitious mid-market Registered Investment Advisor and wealth management firm: $42B AUM, 450 financial advisors, 85,000 high-net-worth and mass-affluent households, 120 engineers and data staff. Pain points: each AI tool takes 6–9 months and $800K–$1.2M because squads rebuild RAG, prompts, guardrails and compliance checks; quarterly compliance reviews and manual architecture sign-offs stall a backlog of 10+ advisor use cases; advisors toggle across 20+ disconnected systems; unapproved LLM use creates PII and FINRA risk with no registry, evals or ROI tracking.';
const AUTOMATIONS = 'Client onboarding; advisor servicing; conversational advisor reporting; advisor meeting preparation; a unified advisor workspace across 20+ systems.';
const GOALS = 'One governed, reusable agentic platform: use case #1 builds the foundation and use cases #2–10 ship in weeks. Strong ROI across the whole catalog.';
const CONSTRAINTS = 'FINRA and SEC compliance; PII protection; human approval before client-facing or money-moving actions; full audit trail.';

// Assumed figures, to be validated: revenue in $ millions, loaded cost in $ thousands.
export const ASSUMPTIONS: FinancialAssumptions = { revenue: 300, ftes: 700, loadedCost: 140, adoption: 6, ambition: 'Balanced', confidence: 'Expected' };

type Seed = Pick<UseCase, 'dept' | 'valueArea' | 'title' | 'headline' | 'kind' | 'investBase' | 'metricLabel' | 'problem' | 'signal' | 'opportunity' | 'steps'> & { share: number; gain: number };

const make = ({ share, gain, ...seed }: Seed): UseCase => ({
  ...seed,
  ...(seed.kind === 'cost' ? { ftesShare: share, capacityGain: gain } : { revShare: share, revLift: gain }),
  businessValue: 'High', speed: 'Medium', feasibility: 'Medium',
  discovery: { rationale: 'From the Acme demo scenario.', priorityMatches: [], origin: 'new-opportunity', assumptionNotes: ['Simulated demo figures. Validate before investment.'] },
});

// Figures are set by hand; the wording below is replaced by the recorded model answer.
const DRAFTS: UseCase[] = [
  make({ dept: 'Client operations', valueArea: 'Customer experience', title: 'Client onboarding', headline: '30–40% faster time to market', kind: 'cost', share: 0.12, gain: 0.35, investBase: 2_200_000, metricLabel: 'onboarding effort freed',
    problem: 'Intake, document checks and compliance routing are manual hand-offs.', signal: 'Long not-in-good-order queues and repeat client requests.', opportunity: 'Agents run intake, check documents and route compliance exceptions. This first use case also builds the shared platform.', steps: ['Collect intake data', 'Verify documents', 'Screen and route exceptions', 'Human approval', 'Open accounts'] }),
  make({ dept: 'Advisor support', valueArea: 'Productivity', title: 'Advisor servicing', headline: 'Free up to 50% of advisor bandwidth', kind: 'cost', share: 0.3, gain: 0.2, investBase: 2_000_000, metricLabel: 'bandwidth freed',
    problem: 'Advisors and support teams work service requests across 20+ tools.', signal: 'High service-ticket volume and swivel-chair work.', opportunity: 'A servicing agent reads and updates systems through governed MCP connectors.', steps: ['Read the request', 'Gather client context', 'Draft the action', 'Approve', 'Execute and log'] }),
  make({ dept: 'Practice management', valueArea: 'Productivity', title: 'Conversational advisor reporting', headline: 'Answers instead of static dashboards', kind: 'cost', share: 0.18, gain: 0.25, investBase: 1_300_000, metricLabel: 'reporting effort freed',
    problem: 'Static dashboards and fixed reports miss client and advisor context.', signal: 'Ad hoc report requests queue on data staff.', opportunity: 'Grounded conversational reporting with data-quality checks before any insight.', steps: ['Interpret the question', 'Check data quality', 'Query governed sources', 'Cite the data', 'Answer'] }),
  make({ dept: 'Advisory', valueArea: 'Business growth', title: 'Advisor meeting preparation', headline: 'Better-prepared client and prospect meetings', kind: 'revenue', share: 0.35, gain: 0.025, investBase: 1_200_000, metricLabel: 'revenue uplift',
    problem: 'Preparation means manual research across portfolio, CRM and research notes.', signal: 'Uneven meeting quality and missed follow-ups.', opportunity: 'A meeting brief built from objectives, goals and portfolio context.', steps: ['Pull client goals', 'Summarise portfolio', 'Add approved research', 'Draft the brief', 'Advisor review'] }),
  make({ dept: 'Technology', valueArea: 'Productivity', title: 'Unified advisor workspace', headline: 'More clients without adding headcount', kind: 'cost', share: 0.35, gain: 0.15, investBase: 2_600_000, metricLabel: 'capacity freed',
    problem: 'CRM, servicing, research, payments and portfolio systems are disconnected.', signal: 'Growth is limited by support headcount.', opportunity: 'One agent workspace over the shared gateway, connectors, context graph and registries.', steps: ['Unify identity', 'Connect systems', 'Build client context', 'Orchestrate agents', 'Measure value'] }),
  make({ dept: 'Compliance', valueArea: 'Security', title: 'Communications surveillance (illustrative)', headline: 'Review by exception', kind: 'cost', share: 0.04, gain: 0.4, investBase: 300_000, metricLabel: 'review effort freed',
    problem: 'Supervisory review samples communications by hand.', signal: 'Review backlog.', opportunity: 'Triage communications and escalate exceptions with evidence.', steps: ['Ingest', 'Classify', 'Escalate', 'Reviewer decides'] }),
  make({ dept: 'Investment research', valueArea: 'Productivity', title: 'Research summarisation (illustrative)', headline: 'Research in minutes', kind: 'cost', share: 0.08, gain: 0.25, investBase: 200_000, metricLabel: 'research time freed',
    problem: 'Long research reports go unread.', signal: 'Low research usage.', opportunity: 'Cited summaries matched to client holdings.', steps: ['Retrieve', 'Summarise', 'Cite', 'Advisor review'] }),
  make({ dept: 'Operations', valueArea: 'Productivity', title: 'Money movement exceptions (illustrative)', headline: 'Fewer manual exceptions', kind: 'cost', share: 0.06, gain: 0.3, investBase: 350_000, metricLabel: 'operations effort freed',
    problem: 'Payment exceptions are resolved by hand.', signal: 'Aged exceptions.', opportunity: 'Assemble evidence and propose a resolution for approval.', steps: ['Detect', 'Assemble evidence', 'Propose', 'Approve'] }),
  make({ dept: 'Growth', valueArea: 'Business growth', title: 'Prospect research (illustrative)', headline: 'Warmer first meetings', kind: 'revenue', share: 0.15, gain: 0.03, investBase: 200_000, metricLabel: 'revenue uplift',
    problem: 'Lead research is manual and inconsistent.', signal: 'Slow lead follow-up.', opportunity: 'Prospect briefs from approved public sources.', steps: ['Collect signals', 'Draft brief', 'Advisor review'] }),
  make({ dept: 'Engineering', valueArea: 'Productivity', title: 'Software factory for connectors (illustrative)', headline: 'New connectors in days', kind: 'cost', share: 0.11, gain: 0.25, investBase: 400_000, metricLabel: 'engineering capacity freed',
    problem: 'Each integration is hand built.', signal: 'Connector backlog.', opportunity: 'Spec-driven agents draft, test and document MCP connectors.', steps: ['Specify', 'Generate', 'Test', 'Human release'] }),
];

export const USE_CASES: UseCase[] = DRAFTS.map((item) => {
  const text = recorded.portfolio.useCases.find((entry) => entry.title === item.title);
  return text ? { ...item, problem: text.problem, signal: text.signal, opportunity: text.opportunity, steps: text.steps } : item;
});

// Levels 0–4 for the 11 capability layers.
const MATURITY = [1, 1, 2, 1, 1, 1, 0, 2, 1, 0, 2];
const NARRATIVE = `${recorded.portfolio.narrative} Financial figures are demo assumptions, not forecasts.`;
export const MEMORIES = [
  'Acme Wealth Partners wants one governed, reusable agentic platform, not 10+ point solutions.',
  'FINRA/SEC compliance, PII protection and human approval are non-negotiable.',
  'Client onboarding is use case #1 and builds the shared foundation.',
];

export const advisorSnapshot = (): Partial<AppState> => ({
  orgName: ORG, organizationContext: CONTEXT, industry: 'Financial services', scope: 'Whole organization', currency: '$',
  phase: 'intake', intakeStep: 0, journeyMode: 'guided', journeyStep: 1, journeyVisited: [], journeyCompleted: false, activeTab: 'case', selectedItemIndex: 0,
  assumptions: ASSUMPTIONS, automateText: AUTOMATIONS, goalsText: GOALS, constraintText: CONSTRAINTS, desiredUseCaseCount: USE_CASES.length,
  maturityLevels: MATURITY, useCases: USE_CASES, planIncluded: USE_CASES.map((_, index) => index < 5),
  recommendationStatus: 'ready', recommendationNarrative: NARRATIVE,
});

export const factorySnapshot = (): DarkFactorySnapshot => ({
  ...DEFAULT_DARK_FACTORY_SNAPSHOT,
  organizationName: ORG,
  outcome: 'Ship each new advisor AI use case in weeks instead of 6–9 months by reusing one governed agentic platform, with compliance evidence produced on every change.',
  sponsor: 'Chief Technology Officer',
  scope: 'Advisor platform engineering',
  autonomy: 'L4',
  constraints: ['Private network / VPC', 'Human release approval', 'Cost ceiling'],
  successMeasure: 'Within 12 months: use cases 2–5 each live in under 8 weeks, with zero unreviewed client-facing releases.',
  selectedUseCase: { title: USE_CASES[0].title, department: USE_CASES[0].dept, problem: USE_CASES[0].problem, opportunity: USE_CASES[0].opportunity, steps: USE_CASES[0].steps },
});
