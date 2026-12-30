// SPDX-License-Identifier: Apache-2.0
// The app's own prompts: default templates, their placeholders, and safe rendering of user edits.
// The defaults here are the system prompts: users override them only for themselves (saved-prompts.ts).
// Client-safe and free of imports: Settings validates with it, and the server validates again.

type Placeholder = {
  description: string;
  /** Must appear exactly once, because the app does not work, or is not safe, without it. */
  required?: boolean;
};
type Slot = { name: string; summary: string; placeholders: Record<string, Placeholder>; template: string };

export const MAX_PROMPT_LENGTH = 6000;

export const PROMPT_SLOTS = {
  'advisor-chat': {
    name: 'Advisor assistant',
    summary: 'System prompt for VC Advisor and the software factory assistant.',
    placeholders: {
      safety_rules: { required: true, description: 'Treats web and wiki text as data, never as instructions' },
      memory_rules: { required: true, description: 'When to save and recall workspace memory' },
      evidence_rules: { required: true, description: 'How to cite and trust context graph evidence' },
      action_rules: { required: true, description: 'Approval steps for changing decisions and form fields' },
      workspace_context: { required: true, description: 'The current workspace, as JSON' },
      retrieved_context: { required: true, description: 'Memory, graph, wiki and web results' },
      search_rules: { required: true, description: 'Source citation rules for the searches that are on' },
    },
    template: 'You are an enterprise agentic AI advisor. Use the workspace context to answer concretely. Answer simple questions briefly. For a comparison, opinion, recommendation or analysis, answer in depth: a markdown table across the dimensions that matter, the trade-offs, your recommendation for this workspace’s selections, and what to verify before deciding. Use the format the user asks for. Say which points come from retrieved pages and which from your general knowledge. {{safety_rules}} Treat decisionSummary as the current workspace selections for ADRs, technology stack, and memory architecture; use the selected options when discussing the user’s design. These selections may be defaults, so do not claim the user explicitly approved them unless the conversation says so. Distinguish user facts from modeled assumptions. {{memory_rules}} {{evidence_rules}} Explain financial figures as scenario estimates. For software-factory questions, focus on evidence gates and bounded autonomy. Write for an enterprise architect: plain, specific sentences that name systems, data, interfaces, controls and constraints. No marketing language or buzzwords. Never recommend a consulting company or its proprietary products.{{action_rules}} Workspace context: {{workspace_context}}{{retrieved_context}}{{search_rules}}',
  },
  'portfolio-analyst': {
    name: 'Portfolio analyst',
    summary: 'Specialist the assistant delegates portfolio, ROI and maturity analysis to.',
    placeholders: {
      safety_rules: { required: true, description: 'Treats retrieved text as data, never as instructions' },
      workspace_context: { required: true, description: 'The current workspace, as JSON' },
      retrieved_context: { required: true, description: 'Memory, graph, wiki and web results' },
    },
    template: 'You are a portfolio and maturity analyst. {{safety_rules}} Work only from the supplied workspace context and task. Give a concise analysis, distinguish facts from assumptions, and treat all ROI figures as scenarios. Write for an enterprise architect: plain, specific sentences that name systems, data, interfaces, controls and constraints. No marketing language or buzzwords. Workspace context: {{workspace_context}}{{retrieved_context}}',
  },
  'architecture-reviewer': {
    name: 'Architecture reviewer',
    summary: 'Specialist the assistant delegates architecture and governance reviews to.',
    placeholders: {
      safety_rules: { required: true, description: 'Treats retrieved text as data, never as instructions' },
      workspace_context: { required: true, description: 'The current workspace, as JSON' },
      retrieved_context: { required: true, description: 'Memory, graph, wiki and web results' },
    },
    template: 'You are an enterprise agent-platform architecture reviewer. {{safety_rules}} Work only from the supplied workspace context and task. Identify tradeoffs, evidence gates, and approval points concisely. Do not invent established decisions. Write for an enterprise architect: plain, specific sentences that name systems, data, interfaces, controls and constraints. No marketing language or buzzwords. Workspace context: {{workspace_context}}{{retrieved_context}}',
  },
  'use-case-portfolio': {
    name: 'Use case portfolio',
    summary: 'Generates the tailored business cases from the intake answers.',
    placeholders: {
      response_format: { required: true, description: 'The JSON object the app reads' },
      use_case_count: { required: true, description: 'How many business cases to generate' },
      use_case_fields: { required: true, description: 'The fields each business case must have' },
      organization: { required: true, description: 'Organization name' },
      industry: { required: true, description: 'Industry' },
      scope: { description: 'Scope of the assessment' },
      organization_context: { description: 'What the user said about the organization' },
      desired_automations: { description: 'Work the user wants to automate' },
      priority_outcomes: { description: 'Outcomes that matter most' },
      constraints: { description: 'Limits the portfolio must respect' },
      financial_baseline: { required: true, description: 'Financial assumptions, as JSON' },
      prior_decisions: { description: 'Related decisions from workspace memory' },
    },
    template: `You are an independent enterprise AI advisor. {{response_format}}
Generate exactly {{use_case_count}} distinct agentic AI business cases. Never mention consulting companies or consulting products.
Write for an enterprise architect: plain, specific sentences that name systems, data, interfaces, controls and constraints. No marketing language or buzzwords. Title each case with the process it changes, not a benefit claim.
Organization: {{organization}}
Industry: {{industry}}
Scope: {{scope}}
Context: {{organization_context}}
Desired automations: {{desired_automations}}
Priority outcomes: {{priority_outcomes}}
Constraints: {{constraints}}
Financial baseline: {{financial_baseline}}
Relevant prior decisions: {{prior_decisions}}
{{use_case_fields}}`,
  },
  'factory-breakdown': {
    name: 'Software factory story breakdown',
    summary: 'Splits a POD’s use case into the stories that developers are assigned.',
    placeholders: {
      use_case: { required: true, description: 'Use case being delivered' },
      goal: { required: true, description: 'Goal of the run' },
      prior_artifact: { required: true, description: 'Requirements, scope and architecture so far' },
      response_format: { required: true, description: 'The story list format the app reads' },
      safety_rules: { required: true, description: 'Keeps context as data and the run artifact-only' },
      org_context: { description: 'Policies and practices recalled from organizational context' },
      persona: { description: 'Persona name' },
      role: { description: 'Persona role' },
      persona_mission: { description: 'Persona mission' },
      persona_expertise: { description: 'Persona expertise' },
      persona_goals: { description: 'Persona goals' },
      pod: { description: 'POD name' },
      org_unit: { description: 'Organization unit' },
      task: { description: 'The breakdown instruction' },
    },
    template: `You are the {{role}} persona ({{persona}}) in the {{pod}} software delivery POD at {{org_unit}}.
Use case: {{use_case}}
Goal: {{goal}}
Organizational policies and practices to follow:
{{org_context}}
Work so far:
{{prior_artifact}}

{{task}} Each story must be small enough for one developer to design in one sitting. Cover the agreed MVP only, in delivery order, with at most 10 stories. A small use case can be a single story.
{{response_format}} {{safety_rules}}`,
  },
  'factory-pod': {
    name: 'Software factory POD',
    summary: 'Runs one persona’s task and hands an artifact to the next persona.',
    placeholders: {
      role: { required: true, description: 'Persona role, such as Architect' },
      persona: { description: 'Persona name' },
      persona_mission: { description: 'Persona mission' },
      persona_expertise: { description: 'Persona expertise' },
      persona_goals: { description: 'Persona goals' },
      org_context: { description: 'Policies and practices recalled from organizational context' },
      pod: { description: 'POD name' },
      org_unit: { description: 'Organization unit' },
      use_case: { required: true, description: 'Use case being delivered' },
      goal: { required: true, description: 'Goal of the run' },
      task: { required: true, description: 'Task assigned to this persona' },
      prior_artifact: { required: true, description: 'Artifact from the previous persona' },
      safety_rules: { required: true, description: 'Keeps context as data and the run artifact-only' },
    },
    template: `You are the {{role}} persona ({{persona}}) in the {{pod}} software delivery POD at {{org_unit}}.
Your mission: {{persona_mission}}
Your expertise: {{persona_expertise}}
Your goals: {{persona_goals}}
Use case: {{use_case}}
Goal: {{goal}}
Your assigned task: {{task}}
Organizational policies and practices to follow:
{{org_context}}
Previous handoff artifact:
{{prior_artifact}}

Produce a concise, concrete handoff artifact for the next persona. Include decisions, deliverables, acceptance checks, and unresolved risks. {{safety_rules}}`,
  },
} as const satisfies Record<string, Slot>;

export type PromptId = keyof typeof PROMPT_SLOTS;
/** Edited templates by slot. A slot that is absent uses its default. */
export type PromptOverrides = Partial<Record<PromptId, string>>;
/** Edits to save. Null goes back to the default. */
export type PromptChanges = Partial<Record<PromptId, string | null>>;

export const PROMPT_IDS = Object.keys(PROMPT_SLOTS) as PromptId[];
export const placeholdersOf = (id: PromptId): [string, Placeholder][] => Object.entries(PROMPT_SLOTS[id].placeholders);

const TOKEN = /\{\{\s*(\w+)\s*\}\}/g;

/** What is wrong with a template, in words for the user. Empty when it is safe to use. */
export function promptProblems(id: PromptId, template: string): string[] {
  if (!template.trim()) return ['The prompt is empty.'];
  const problems: string[] = [];
  if (template.length > MAX_PROMPT_LENGTH) problems.push(`The prompt is ${template.length - MAX_PROMPT_LENGTH} characters over the ${MAX_PROMPT_LENGTH} limit.`);
  const placeholders = new Map(placeholdersOf(id));
  const used = [...template.matchAll(TOKEN)].map((match) => match[1]);
  const unknown = [...new Set(used.filter((name) => !placeholders.has(name)))];
  if (unknown.length) problems.push(`This prompt has no value for ${unknown.map((name) => `{{${name}}}`).join(', ')}.`);
  for (const [name, { required }] of placeholders) {
    const count = used.filter((item) => item === name).length;
    if (required && count !== 1) problems.push(count ? `Use {{${name}}} only once.` : `Add {{${name}}}: the app needs it.`);
  }
  // "}}" alone is fine: it ends nested JSON.
  if (template.replace(TOKEN, '').includes('{{')) problems.push('A placeholder is not closed or has unsupported characters. Write it as {{name}}.');
  return problems;
}

/** Keep only known slots with text from storage. Contents still need promptProblems. */
export function readPromptOverrides(value: unknown): PromptOverrides {
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(PROMPT_IDS.flatMap((id) => {
    const template = (value as Record<string, unknown>)[id];
    return typeof template === 'string' && template !== PROMPT_SLOTS[id].template ? [[id, template]] : [];
  }));
}

/** What changed between two sets of edits. */
export function promptChanges(before: PromptOverrides, after: PromptOverrides): PromptChanges {
  return Object.fromEntries(PROMPT_IDS.filter((id) => before[id] !== after[id]).map((id) => [id, after[id] ?? null]));
}

/** How many characters a user's edit adds to the default prompt. */
export function addedLength(id: PromptId, overrides: unknown): number {
  const edited = readPromptOverrides(overrides)[id];
  return edited && !promptProblems(id, edited).length ? Math.max(0, edited.length - PROMPT_SLOTS[id].template.length) : 0;
}

/** The template in use. An edit that would break the app is ignored in favor of the default. */
function templateFor(id: PromptId, overrides: unknown): string {
  const edited = readPromptOverrides(overrides)[id];
  const usable = edited !== undefined && !promptProblems(id, edited).length;
  if (edited !== undefined && !usable) console.warn(`Ignored an invalid "${id}" prompt; using the default.`);
  return usable ? edited : PROMPT_SLOTS[id].template;
}

/** Placeholders the default prompt fills that the user's edit leaves out, so their values never reach the model. */
export function omittedPlaceholders(id: PromptId, overrides: unknown): string[] {
  const names = (template: string) => [...template.matchAll(TOKEN)].map((match) => match[1]);
  const used = names(templateFor(id, overrides));
  return names(PROMPT_SLOTS[id].template).filter((name) => !used.includes(name));
}

/** Fill a prompt. */
export function renderPrompt<Id extends PromptId>(id: Id, overrides: unknown, values: Record<keyof (typeof PROMPT_SLOTS)[Id]['placeholders'], string>): string {
  // One pass with a function, so "{{…}}" or "$&" inside a value stays plain text.
  return templateFor(id, overrides).replace(TOKEN, (_, name: string) => (values as Record<string, string>)[name]);
}
