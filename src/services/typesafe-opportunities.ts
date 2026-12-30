// SPDX-License-Identifier: Apache-2.0
// Other decision model uses: intake normalization, ranking and architecture advice.
import { selectedOptions } from './calculations';
import { choice, noul, score, type Questions, type SystemOneResult } from '@typesafe-ai/sdk';
import type { ArchSelection } from '@/types/architecture';
import type { AdvisorRequest, JevActivity, UseCase } from '@/types';
import { ARCHITECTURE_LAYERS } from '../data/architecture-layers';
import { ADRS } from '../data/adrs';
import { LAYERS } from '../data/layers';
import { LEVEL_LABELS } from '../data/presets';
import { observe, observeUsage } from './observability';
import { createDecisionModel, type DecisionModelConfig } from './decision-model';
import { readReportedCost } from './typesafe-advisor';

/** What was asked and answered, and by which model, for the technical details panel. */
type Inspection = Required<Pick<JevActivity, 'trace' | 'call'>>;

async function observedDecision(input: { state: unknown; questions: Questions }, config: DecisionModelConfig): Promise<SystemOneResult<Questions> & Inspection> {
  return observe(`gen_ai.decision.${config.provider}`, { 'gen_ai.operation.name': 'chat', 'gen_ai.provider.name': config.provider, 'gen_ai.request.model': config.model || config.deployment || config.provider }, async () => {
    const started = performance.now();
    const response = await createDecisionModel(config).systemOne(input) as unknown as SystemOneResult<Questions>;
    observeUsage({ model: response.model, inputTokens: response.usage?.input_tokens, outputTokens: response.usage?.output_tokens });
    const { input_tokens: inputTokens = 0, output_tokens: outputTokens = 0 } = response.usage ?? {};
    return Object.assign(response, {
      trace: { request: input, response: response.answers },
      call: { provider: config.provider, model: response.model, usage: { inputTokens, outputTokens, costUsd: readReportedCost(response.usage), latencyMs: Math.round(performance.now() - started) } },
    });
  });
}

const FIT_LEVELS = [
  'No meaningful fit or evidence points against it.',
  'Weak fit with material reservations.',
  'Mixed fit; useful but important gaps remain.',
  'Strong fit for the stated goal and constraints.',
  'Exceptional direct fit with few material reservations.',
] as const;

type IntakeOption = { label: string; value: string; description: string };
type IntakeGroup = 'automations' | 'outcomes' | 'constraints';
export type IntakeNormalizationInput = Record<IntakeGroup, { text: string; options: IntakeOption[] }>;
export type IntakeNormalizationResult = Record<IntakeGroup, { selected: string[]; other: string[]; uncertain: string[] }>;

const fragments = (text: string) => text.split(/[;\n]/).map((value) => value.trim()).filter(Boolean).slice(0, 12);

/** Maps free-text intake clauses to the existing controlled taxonomy; exact text is
 * retained whenever the decision model has no confident match. */
export async function normalizeIntake(input: IntakeNormalizationInput, config: DecisionModelConfig): Promise<IntakeNormalizationResult> {
  const state: Record<string, unknown> = {};
  const questions: Questions = {};
  for (const group of Object.keys(input) as IntakeGroup[]) {
    const groupInput = input[group];
    state[group] = { clauses: fragments(groupInput.text), options: groupInput.options };
    for (const [index] of fragments(groupInput.text).entries()) {
      questions[`${group}_${index}`] = choice(
        `Map \`${group}.clauses[${index}]\` to one existing option only when it has the same business intent. Choose unmapped for a distinct, ambiguous, or unsupported intent.`,
        Object.fromEntries([...groupInput.options.map((option) => [option.value, `${option.label}: ${option.description}`]), ['unmapped', 'No option faithfully represents this clause.']]),
      );
    }
  }
  const response = await observedDecision({ state: JSON.parse(JSON.stringify(state)), questions }, config);
  const result = {} as IntakeNormalizationResult;
  for (const group of Object.keys(input) as IntakeGroup[]) {
    const selected = new Set<string>(); const other: string[] = []; const uncertain: string[] = [];
    for (const [index, clause] of fragments(input[group].text).entries()) {
      const answer = response.answers[`${group}_${index}`];
      if (!answer || answer.type !== 'choice' || answer.choice === 'unmapped') { other.push(clause); continue; }
      if (answer.confidence < 0.7) { other.push(clause); uncertain.push(clause); continue; }
      selected.add(answer.choice as string);
    }
    result[group] = { selected: [...selected], other, uncertain };
  }
  return result;
}

export type ResearchCandidate = { title: string; url: string; content: string };
export async function selectResearchEvidence(organizationName: string, candidates: ResearchCandidate[], config: DecisionModelConfig): Promise<number[]> {
  if (candidates.length === 0) return [];
  const questions: Questions = {};
  for (const [index] of candidates.entries()) {
    questions[`source_${index}`] = score(`Rate whether \`sources[${index}]\` is reliable, materially about \`organization.name\`, and useful for an agentic-AI business-case context.`, FIT_LEVELS);
    questions[`supports_${index}`] = noul(`Does \`sources[${index}]\` contain concrete organization-specific evidence rather than generic commentary?`);
  }
  const response = await observedDecision({ state: { organization: { name: organizationName }, sources: candidates }, questions }, config);
  return candidates.flatMap((_, index) => {
    const fit = response.answers[`source_${index}`]; const evidence = response.answers[`supports_${index}`];
    return fit?.type === 'score' && evidence?.type === 'noul' && fit.score >= 3 && evidence.noul >= 0.65 ? [index] : [];
  });
}

export type AgentSearchCandidate = { id: string; name: string; description: string; department: string; capabilities: string[] };
export async function rankAgentsSemantically(query: string, agents: AgentSearchCandidate[], config: DecisionModelConfig): Promise<string[]> {
  if (!query.trim() || agents.length === 0) return [];
  const questions: Questions = {};
  agents.forEach((_, index) => { questions[`agent_${index}`] = score(`Rate whether \`agents[${index}]\` is a useful match for \`query\`. Match capability and operating purpose, not just shared words.`, FIT_LEVELS); });
  const response = await observedDecision({ state: { query, agents: agents.map((agent) => ({ id: agent.id, name: agent.name, description: agent.description, department: agent.department, capabilities: agent.capabilities })) }, questions }, config);
  return agents.map((agent, index) => ({ agent, answer: response.answers[`agent_${index}`] }))
    .filter((item) => item.answer?.type === 'score' && item.answer.score >= 2 && item.answer.confidence >= 0.5)
    .sort((left, right) => (right.answer as { score: number }).score - (left.answer as { score: number }).score)
    .map((item) => item.agent.id);
}

export async function evaluateArchitectureFit(input: { priorities: string; constraints: string; selections: ArchSelection[] }, config: DecisionModelConfig): Promise<{ fit: Array<{ layerNum: string; optionId: string; score: number; confidence: number }> } & Inspection> {
  const selected = input.selections.flatMap((selection) => {
    const layer = ARCHITECTURE_LAYERS.find((item) => item.num === selection.layerNum);
    const option = layer?.options.find((item) => item.id === selection.optionId);
    return layer && option ? [{ ...selection, layer: layer.name, option: { id: option.id, label: option.label, description: option.description, impliedLevel: option.impliedLevel, tradeoffs: [...option.tradeoffs] } }] : [];
  });
  const questions: Questions = {};
  selected.forEach((_, index) => { questions[`selection_${index}`] = score(`Rate how well \`selections[${index}]\` supports \`business.priorities\` while respecting \`business.constraints\`.`, FIT_LEVELS); });
  const response = await observedDecision({ state: { business: { priorities: input.priorities, constraints: input.constraints }, selections: selected }, questions }, config);
  const fit = selected.flatMap((selection, index) => {
    const answer = response.answers[`selection_${index}`];
    return answer?.type === 'score' ? [{ layerNum: selection.layerNum, optionId: selection.optionId, score: answer.score, confidence: answer.confidence }] : [];
  });
  return { fit, trace: response.trace, call: response.call };
}

export interface ReferenceArchitectureInput {
  organization: { name: string; industry: string; context: string };
  priorities: string;
  constraints: string;
  maturityLevels: number[];
  useCases: Array<Pick<UseCase, 'title' | 'dept' | 'opportunity'>>;
  adrChoices: number[];
  stackChoices: number[];
  extraFrameworks?: number[];
}

export interface ReferenceArchitectureAdvice {
  layerNum: string;
  optionId?: string;
  confidence: number;
  needsEvidence: boolean;
}

export async function recommendReferenceArchitecture(input: ReferenceArchitectureInput, config: DecisionModelConfig): Promise<{ advice: ReferenceArchitectureAdvice[] } & Inspection> {
  const state = {
    context: {
      organization: { ...input.organization, context: input.organization.context.slice(0, 1600) }, priorities: input.priorities.slice(0, 1600), constraints: input.constraints.slice(0, 1600),
      maturityAssessment: input.maturityLevels.slice(0, 11).map((level, index) => ({ capability: LAYERS[index]?.name, level, stage: LEVEL_LABELS[level] ?? 'Unknown' })),
      useCases: input.useCases.slice(0, 10).map((useCase) => ({ title: useCase.title, department: useCase.dept, opportunity: useCase.opportunity.slice(0, 500) })),
      architectureDecisions: input.adrChoices.flatMap((choice, index) => { const adr = ADRS[index]; const option = adr?.options[choice]; return adr && option ? [{ adr: adr.num, title: adr.title, selected: option.name }] : []; }),
      techStack: input.stackChoices.flatMap((_, index) => { const layer = LAYERS[index]; const names = selectedOptions(LAYERS, index, input.stackChoices, input.extraFrameworks).map((option) => option.name).join(', '); return layer && names ? [{ layer: layer.num, capability: layer.name, selected: names }] : []; }),
    },
    layers: ARCHITECTURE_LAYERS.map((layer) => ({ num: layer.num, name: layer.name, purpose: layer.purpose, maturityRefs: layer.maturityRefs, options: layer.options.map((option) => ({ id: option.id, label: option.label, description: option.description, impliedLevel: option.impliedLevel, tradeoffs: option.tradeoffs })) })),
  };
  const questions: Questions = {};
  state.layers.forEach((layer, index) => {
    questions[`option_${index}`] = choice(`Choose the most appropriate approved option for \`layers[${index}]\` given the organization context, maturity assessment, selected ADRs, and selected tech stack. Choose defer when missing evidence makes a recommendation unsafe.`, Object.fromEntries([...layer.options.map((option) => [option.id, `${option.label}: ${option.description}; maturity requirement ${option.impliedLevel}; trade-offs: ${option.tradeoffs.join(', ')}`]), ['defer', 'Do not recommend an option until more evidence is available.']]));
    questions[`evidence_${index}`] = noul(`Does \`layers[${index}]\` require material missing evidence before a reference-architecture option can be responsibly recommended?`);
  });
  const response = await observedDecision({ state: JSON.parse(JSON.stringify(state)), questions }, config);
  const advice = state.layers.flatMap((layer, index) => {
    const option = response.answers[`option_${index}`]; const evidence = response.answers[`evidence_${index}`];
    if (option?.type !== 'choice' || evidence?.type !== 'noul') return [];
    return [{ layerNum: layer.num, optionId: option.choice === 'defer' ? undefined : String(option.choice), confidence: option.confidence, needsEvidence: evidence.noul >= 0.55 }];
  });
  return { advice, trace: response.trace, call: response.call };
}

export async function findPortfolioReviewCases(advisor: AdvisorRequest, useCases: UseCase[], config: DecisionModelConfig): Promise<Set<number>> {
  const questions: Questions = {};
  useCases.forEach((_, index) => {
    questions[`plausible_${index}`] = score(`Rate whether \`useCases[${index}]\` is a plausible governed agentic-AI opportunity for \`organization\`, given its workflow, stated priorities, and constraints.`, FIT_LEVELS);
  });
  for (let left = 0; left < useCases.length; left += 1) for (let right = left + 1; right < useCases.length; right += 1) {
    const words = new Set(useCases[left].title.toLowerCase().split(/\W+/));
    const overlap = useCases[right].title.toLowerCase().split(/\W+/).filter((word) => words.has(word)).length;
    if (overlap >= 2) questions[`duplicate_${left}_${right}`] = noul(`Do \`useCases[${left}]\` and \`useCases[${right}]\` materially describe the same business workflow and should one be reviewed as a duplicate?`);
  }
  const response = await observedDecision({ state: JSON.parse(JSON.stringify({ organization: advisor, useCases })), questions }, config);
  const review = new Set<number>();
  useCases.forEach((_, index) => { const answer = response.answers[`plausible_${index}`]; if (answer?.type === 'score' && answer.score <= 1 && answer.confidence >= 0.6) review.add(index); });
  Object.entries(response.answers).forEach(([key, answer]) => {
    const match = /^duplicate_(\d+)_(\d+)$/.exec(key);
    if (match && answer.type === 'noul' && answer.noul >= 0.7) review.add(Number(match[2]));
  });
  return review;
}
