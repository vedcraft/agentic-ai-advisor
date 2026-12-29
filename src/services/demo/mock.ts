// SPDX-License-Identifier: Apache-2.0
// Simulated replacements for the paid services. Nothing here calls the network.
import type { SystemOneInput, SystemOneResult } from '@/services/decision-providers';
import { calculatePortfolioMetrics, calculateUseCaseMetrics } from '@/services/calculations';
import type { FinancialAssumptions, UseCase } from '@/types';
import recorded from './recorded.json';
import { CONTEXT, MEMORIES, USE_CASES, advisorSnapshot } from './scenario';

export const DEMO_MODEL = 'Demo model (simulated)';
export const DEMO_DECISION_MODEL = 'Demo decision model (simulated)';

// Reference architecture choice for each of the 14 layers, fitted to the Acme scenario.
const ARCHITECTURE_PICKS = ['api-first', 'lakehouse', 'graph-resolution', 'knowledge-graph', 'intelligent-context', 'abac', 'generative-ai', 'hybrid-reasoning', 'instructional-agents', 'full-gateway', 'audit-observability', 'mcp-servers', 'custom-apps', 'testing-center'];

export function mockDecision({ questions }: SystemOneInput): SystemOneResult {
  const answers = Object.fromEntries(Object.entries(questions as Record<string, { type: string; criteria?: unknown }>).map(([name, question]) => {
    if (question.type === 'choice') {
      const options = Object.keys(question.criteria as object);
      // Unmapped keeps the user's own intake wording.
      const layer = /^option_(\d+)$/.exec(name);
      const choice = [layer ? ARCHITECTURE_PICKS[Number(layer[1])] : '', 'unmapped', 'capacity', 'L4'].find((item) => options.includes(item)) ?? options.find((item) => item !== 'defer') ?? options[0];
      return [name, { type: 'choice', choice, confidence: 0.86 }];
    }
    if (question.type === 'score') {
      // Candidates keep the scenario's order: the five priority use cases rank first.
      const index = Number(/^candidate_(\d+)/.exec(name)?.[1] ?? NaN);
      const score = Number.isNaN(index) ? 3.2 : index < 5 ? 3.8 - index * 0.15 : 2.6 - (index - 5) * 0.1;
      return [name, { type: 'score', score, confidence: 0.84 }];
    }
    const likely = /^(supports|regulatory|human_approval|sensitive)/.test(name);
    return [name, { type: 'noul', noul: likely ? 0.92 : 0.15 }];
  }));
  return { answers, model: DEMO_DECISION_MODEL, usage: { input_tokens: 0, output_tokens: 0 } };
}

export function mockText(prompt: string): string {
  const wanted = /Generate exactly (\d+) distinct/.exec(prompt);
  if (wanted) {
    const useCases = USE_CASES.slice(0, Number(wanted[1])).map(({ discovery, ...item }) => ({ ...item, rationale: discovery?.rationale }));
    return JSON.stringify({ useCases, narrative: advisorSnapshot().recommendationNarrative });
  }
  if (prompt.includes('{"stories":')) return JSON.stringify({ stories: [{ title: 'Submit an application', description: 'A client submits the required details.', acceptance: ['A reference number is shown after submission.'], layers: ['frontend', 'backend'] }, { title: 'Record an audit trail', description: 'Every decision is recorded.', acceptance: ['Each status change has an actor and time.'], layers: ['backend'] }] });
  const line = (label: string) => new RegExp(`^${label}: (.+)$`, 'm').exec(prompt)?.[1] ?? '';
  return `## ${line('Your assigned task') || 'Handoff'} (simulated demo artifact)\n\n**Use case:** ${line('Use case')}\n\n**Decisions**\n- Reuse the shared LLM gateway, MCP connectors, context graph and registries.\n- Keep a named human approval before any client-facing or money-moving action.\n\n**Deliverables**\n- Versioned spec, implementation plan and test cases for this step.\n- Evidence pack: eval results, PII checks and audit log sample.\n\n**Acceptance checks**\n- Evals meet the agreed threshold; no PII in prompts or traces.\n- Reviewer signs off before promotion.\n\n**Open risks**\n- Source-system data quality and connector access approvals.`;
}

/** Recorded web search results. */
export const mockSources = recorded.sources;

/** Stands in for the web search API used by organization research. */
export const mockSearchFetch = (async () => Response.json({ answer: CONTEXT, results: [{ title: 'Demo scenario brief (fictitious company)', url: 'https://example.com/acme-wealth-partners', content: CONTEXT }] })) as unknown as typeof fetch;

export type DemoState = { source?: string; useCases?: UseCase[]; assumptions?: FinancialAssumptions; planIncluded?: boolean[] };
const money = (value: number) => `$${(value / 1_000_000).toFixed(1)}M`;

function valueTable({ useCases = USE_CASES, assumptions, planIncluded, source = 'your workspace assumptions' }: DemoState & { assumptions: FinancialAssumptions }): string {
  const plan = planIncluded ?? useCases.map((_, index) => index < 5);
  const total = calculatePortfolioMetrics(useCases, assumptions, plan);
  const rows = useCases.filter((_, index) => plan[index]).map((item) => {
    const metrics = calculateUseCaseMetrics(item, assumptions);
    return `| ${item.title} | ${money(metrics.annualBenefit)} | ${money(metrics.yearOneInvest)} | ${Math.round(metrics.paybackMonths)} mo |`;
  });
  return `| Use case in plan | Annual benefit | Year-one investment | Payback |\n|---|---|---|---|\n${rows.join('\n')}\n\n**Plan total:** ${money(total.totalAnnual)} a year, 3-year NPV ${money(total.totalNpv)}, blended payback ${total.blendedPayback}. These are scenario estimates from ${source}.`;
}

/** A recorded or calculated reply for the demo chat; numbers always come from the workspace's own figures. */
export function mockAnswer(question: string, state: DemoState & { assumptions: FinancialAssumptions }, { factory = false, memories = MEMORIES } = {}): string {
  const asks = (pattern: RegExp) => pattern.test(question);
  const note = '\n\n_Demo mode: calculated or looked up, no model was called._';
  const replay = (answer: string, extra = '') => `${answer}${extra}\n\n_Demo mode: replay of an answer recorded from ${recorded.model} on ${recorded.recordedAt}. No model was called now; verify regulatory references._`;
  const value = `\n\n### Value\n${valueTable(state)}`;
  const related = `\n\nRelated web results (recorded):\n${mockSources.map((page) => `- ${page.title}: ${page.url}`).join('\n')}`;
  if (asks(/remember|memory|recall|what did (i|we)/i)) return 'What I hold for this workspace:\n\n' + memories.map((item) => `- ${item}`).join('\n') + note;
  if (asks(/design|reusable|we are acme/i) && asks(/architecture|roadmap|sdlc/i)) return replay(recorded.chat.starter, value + related);
  if (asks(/roi|value|cost|benefit|payback|npv|invest/i)) return valueTable(state) + note;
  if (asks(/roadmap|maturity|gap/i)) return replay(recorded.chat.roadmap);
  if (asks(/finra|sec\b|compliance|govern|risk|pii|security|shadow/i)) return replay(recorded.chat.governance, related);
  if (asks(/sdlc|factory|autonom|harness|pilot/i)) return replay(recorded.chat.sdlc);
  if (asks(/architect|adr|gateway|mcp|context graph|registr|eval/i)) return replay(recorded.chat.architecture);
  if (asks(/first|next|priorit|use.?case|start/i)) return replay(recorded.chat.first, value);
  if (factory) return replay(recorded.chat.sdlc);
  return 'Demo mode answers a set of prepared topics. Try: **design the reusable architecture**, **ROI**, **maturity roadmap**, **FINRA/SEC controls**, **AI SDLC plan** or **which use case first?**';
}
