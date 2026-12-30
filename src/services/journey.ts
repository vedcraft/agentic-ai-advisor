// SPDX-License-Identifier: Apache-2.0
// Definition of the six guided journey steps.
import type { JourneyStep, JourneyStepDefinition, TabId } from '@/types';

export interface JourneyPersistence { completed: boolean }
export const JOURNEY_STORAGE_KEY = 'agentic-ai-advisor:journey:v1';

export const JOURNEY_STEPS: JourneyStepDefinition[] = [
  { id: 1, label: 'Scope & constraints', description: 'Record organization scope, financial baseline, priorities and constraints.', output: 'Scope, assumptions and constraints used by later steps.', targetTab: null, requiresIntake: true, agent: { title: 'Business Context Analyst', purpose: 'Extract priorities, constraints, and baseline assumptions.', inputs: ['Business context', 'Top priorities', 'Constraints'], outputs: ['Structured priorities', 'Assumption suggestions'], status: 'planned' } },
  { id: 2, label: 'Business case', description: 'Compare use cases by annual benefit, investment, payback and capacity freed. Choose which go in the plan.', output: 'Selected use cases with NPV and payback.', targetTab: 'case', requiresIntake: false, agent: { title: 'Value Case Analyst', purpose: 'Rank use cases and explain ROI drivers.', inputs: ['Priorities', 'Financial baseline', 'Use-case catalog'], outputs: ['Ranked use cases', 'ROI rationale'], status: 'planned' } },
  { id: 3, label: 'Baseline capabilities', description: 'Tick the statements that are true for each capability layer. Your answers set its maturity level. Until then, the level is a typical value for your industry, not an AI assessment.', output: 'Baseline maturity and capability gaps.', targetTab: 'assess', requiresIntake: false, agent: { title: 'Maturity Assessor', purpose: 'Suggest maturity levels and identify evidence gaps.', inputs: ['Capability evidence', 'Industry context'], outputs: ['Suggested maturity levels', 'Evidence gaps'], status: 'planned' } },
  { id: 4, label: 'Architecture decisions', description: 'Compare options in each architecture decision record (ADR) and select one.', output: 'Decision register with selected options and consequences.', targetTab: 'adr', requiresIntake: false, agent: { title: 'Architecture Decision Advisor', purpose: 'Compare options, risks, and consequences.', inputs: ['Maturity gaps', 'Business case', 'Constraints'], outputs: ['ADR recommendations', 'Risk trade-offs'], status: 'planned' } },
  { id: 5, label: 'Target architecture', description: 'Select products for each capability layer. Check portability and lock-in.', output: 'Target stack and reference architecture diagram.', targetTab: 'stack', requiresIntake: false, agent: { title: 'Technology Stack Advisor', purpose: 'Propose compatible, portable options.', inputs: ['ADR choices', 'Capability gaps', 'Constraints'], outputs: ['Stack recommendations', 'Portability notes'], status: 'planned' } },
  { id: 6, label: 'Summary & roadmap', description: 'Review the business case, capability gaps and adoption phase together.', output: 'Printable summary for architecture and investment review.', targetTab: 'summary', requiresIntake: false, agent: { title: 'Roadmap Planner', purpose: 'Sequence use cases, platform services, and agent catalog items.', inputs: ['Selected use cases', 'Target stack', 'Readiness gaps'], outputs: ['Sequenced roadmap', 'Platform-service backlog'], status: 'planned' } },
];

export function journeyStepToTab(step: JourneyStep): TabId | null { return JOURNEY_STEPS[step - 1].targetTab; }
export function nextJourneyStep(step: JourneyStep): JourneyStep { return Math.min(6, step + 1) as JourneyStep; }
export function previousJourneyStep(step: JourneyStep): JourneyStep { return Math.max(1, step - 1) as JourneyStep; }
export function encodeJourneyPersistence(value: JourneyPersistence): string { return JSON.stringify({ completed: value.completed }); }
export function decodeJourneyPersistence(raw: string | null): JourneyPersistence | null {
  if (!raw) return null;
  try { const value = JSON.parse(raw) as { completed?: unknown }; return typeof value.completed === 'boolean' ? { completed: value.completed } : null; } catch { return null; }
}
