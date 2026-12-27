// SPDX-License-Identifier: Apache-2.0
// Definition of the six guided journey steps.
import type { JourneyStep, JourneyStepDefinition, TabId } from '@/types';

export interface JourneyPersistence { completed: boolean }
export const JOURNEY_STORAGE_KEY = 'agentic-ai-advisor:journey:v1';

export const JOURNEY_STEPS: JourneyStepDefinition[] = [
  { id: 1, label: 'Business context & priorities', description: 'Capture the business baseline, scope, priorities, and constraints.', output: 'A modeled starting point and prioritized outcomes.', targetTab: null, requiresIntake: true, agent: { title: 'Business Context Analyst', purpose: 'Extract priorities, constraints, and baseline assumptions.', inputs: ['Business context', 'Top priorities', 'Constraints'], outputs: ['Structured priorities', 'Assumption suggestions'], status: 'planned' } },
  { id: 2, label: 'Build the business case', description: 'Compare use cases and model value, investment, payback, and capacity freed.', output: 'A selected portfolio with transparent ROI.', targetTab: 'case', requiresIntake: false, agent: { title: 'Value Case Analyst', purpose: 'Rank use cases and explain ROI drivers.', inputs: ['Priorities', 'Financial baseline', 'Use-case catalog'], outputs: ['Ranked use cases', 'ROI rationale'], status: 'planned' } },
  { id: 3, label: 'Assess current capabilities', description: 'Rate the capability layers and identify readiness gaps.', output: 'A current-state maturity baseline.', targetTab: 'assess', requiresIntake: false, agent: { title: 'Maturity Assessor', purpose: 'Suggest maturity levels and identify evidence gaps.', inputs: ['Capability evidence', 'Industry context'], outputs: ['Suggested maturity levels', 'Evidence gaps'], status: 'planned' } },
  { id: 4, label: 'Decide target architecture & approval case', description: 'Resolve architecture decisions and prepare the executive approval narrative.', output: 'Recorded ADR choices plus an approval-ready value story.', targetTab: 'adr', requiresIntake: false, agent: { title: 'Architecture Decision Advisor', purpose: 'Compare options, risks, and consequences.', inputs: ['Maturity gaps', 'Business case', 'Constraints'], outputs: ['ADR recommendations', 'Risk trade-offs'], status: 'planned' } },
  { id: 5, label: 'Finalize architecture & technical stack', description: 'Choose portable platform options for every target-state capability layer.', output: 'A vendor-neutral target stack.', targetTab: 'stack', requiresIntake: false, agent: { title: 'Technology Stack Advisor', purpose: 'Propose compatible, portable options.', inputs: ['ADR choices', 'Capability gaps', 'Constraints'], outputs: ['Stack recommendations', 'Portability notes'], status: 'planned' } },
  { id: 6, label: 'Prioritize the agentic roadmap', description: 'Turn selected use cases and platform gaps into a sequenced plan.', output: 'An executive-ready roadmap and platform backlog.', targetTab: 'summary', requiresIntake: false, agent: { title: 'Roadmap Planner', purpose: 'Sequence use cases, platform services, and agent catalog items.', inputs: ['Selected use cases', 'Target stack', 'Readiness gaps'], outputs: ['Sequenced roadmap', 'Platform-service backlog'], status: 'planned' } },
];

export function journeyStepToTab(step: JourneyStep): TabId | null { return JOURNEY_STEPS[step - 1].targetTab; }
export function nextJourneyStep(step: JourneyStep): JourneyStep { return Math.min(6, step + 1) as JourneyStep; }
export function previousJourneyStep(step: JourneyStep): JourneyStep { return Math.max(1, step - 1) as JourneyStep; }
export function encodeJourneyPersistence(value: JourneyPersistence): string { return JSON.stringify({ completed: value.completed }); }
export function decodeJourneyPersistence(raw: string | null): JourneyPersistence | null {
  if (!raw) return null;
  try { const value = JSON.parse(raw) as { completed?: unknown }; return typeof value.completed === 'boolean' ? { completed: value.completed } : null; } catch { return null; }
}
