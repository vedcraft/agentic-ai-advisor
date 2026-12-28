// SPDX-License-Identifier: Apache-2.0
// Sample records for the Approved Prompt Registry. A template with a `slot` uses only the placeholders of that app
// prompt, so an approved one can be pinned in Settings as it is. One without a slot is for reference and cannot be pinned.
import type { PromptId } from '@/services/prompts';

export type RegistryPrompt = {
  code: string;
  category: 'Advisory' | 'Governance' | 'Architecture';
  name: string;
  summary: string;
  status: 'Approved' | 'Review';
  version: string;
  owner: string;
  risk: string;
  evalScore: string;
  approvedOn: string;
  slot?: PromptId;
  /** Inputs of a reference prompt, as written in its template. */
  variables?: string[];
  source?: string;
  guardrails: string;
  template: string;
};

export const REGISTRY_PROMPTS: RegistryPrompt[] = [
  {
    code: 'ENT-PROMPT-014', category: 'Advisory', name: 'Executive Business Case Synthesizer',
    summary: 'ROI scenarios, payback horizon, and explicit assumption separation.',
    status: 'Approved', version: 'v2.4', owner: 'AI Architecture CoE', risk: 'Tier 2 · Advisory', evalScore: '96.4% passed', approvedOn: 'Dec 18, 2026',
    slot: 'use-case-portfolio',
    guardrails: 'Separates verified facts from scenario estimates and requires every figure to trace to the financial baseline.',
    template: `You are an enterprise agentic AI advisor preparing decision-ready business cases for {{organization}} ({{industry}}). {{response_format}}
Generate exactly {{use_case_count}} distinct agentic AI business cases. Never mention consulting companies or consulting products.

Scope: {{scope}}
Context: {{organization_context}}
Desired automations: {{desired_automations}}
Priority outcomes: {{priority_outcomes}}
Constraints: {{constraints}}
Financial baseline: {{financial_baseline}}
Relevant prior decisions: {{prior_decisions}}

Instructions:
1. Separate verified baseline metrics from scenario estimates.
2. Prefer conservative value drivers and state what each one depends on.
3. Name governance prerequisites and human approval points in the steps.

{{use_case_fields}}`,
  },
  {
    code: 'ENT-PROMPT-021', category: 'Governance', name: 'Agentic Risk & Guardrail Evaluator',
    summary: 'Scores autonomy tier, PII exposure, and policy compliance before deployment.',
    status: 'Approved', version: 'v3.1', owner: 'Model Risk & Compliance', risk: 'Tier 1 · Regulated', evalScore: '98.9% passed', approvedOn: 'Dec 22, 2026',
    slot: 'architecture-reviewer',
    guardrails: 'Flags unapproved external tool use and any Tier 1 workflow without a deterministic fallback.',
    template: `You evaluate proposed agent workflows against enterprise AI policy. {{safety_rules}} Work only from the supplied workspace context and task, and do not invent established decisions.

For each workflow, assess autonomy tier, data classification and PII exposure, MCP tool scopes, and fallback behavior.
Return a verdict of PASS, CONDITIONAL or BLOCK with the evidence for it and concrete remediation steps.

Workspace context: {{workspace_context}}{{retrieved_context}}`,
  },
  {
    code: 'ENT-PROMPT-008', category: 'Architecture', name: 'Capability Maturity Gap Assessor',
    summary: 'Benchmarks organization readiness across data, platform, and governance.',
    status: 'Approved', version: 'v1.9', owner: 'Enterprise Architecture', risk: 'Tier 2 · Advisory', evalScore: '94.8% passed', approvedOn: 'Nov 30, 2026',
    slot: 'portfolio-analyst',
    guardrails: 'Requires observable evidence for every score above Level 2 and prohibits generic maturity recommendations.',
    template: `You assess agentic AI portfolio value and capability maturity. {{safety_rules}} Work only from the supplied workspace context and task.

Output:
- Current maturity (1-5) with the evidence for each score; give no score above 2 without evidence
- Top 3 priority capability gaps
- A 90-day sequenced action plan
Treat all ROI figures as scenarios.

Workspace context: {{workspace_context}}{{retrieved_context}}`,
  },
  {
    code: 'ENT-PROMPT-033', category: 'Architecture', name: 'MCP Tool & Skill Composition Planner',
    summary: 'Maps user workflows to approved MCP servers and enterprise skills.',
    status: 'Review', version: 'v1.2', owner: 'Platform Engineering', risk: 'Tier 2 · Platform', evalScore: '91.2% passed', approvedOn: 'Pending CoE',
    slot: 'architecture-reviewer',
    guardrails: 'References only tools present in the verified MCP Registry and flags missing access scopes.',
    template: `You design minimal skill-to-MCP execution plans. {{safety_rules}} Work only from the supplied workspace context and task.

For each step, name the skill, the approved MCP tool, the access scope it needs, and the evidence it should produce. Flag any tool or scope that is not already approved.

Workspace context: {{workspace_context}}{{retrieved_context}}`,
  },
  {
    code: 'prompt-reasoning-problem-eval', category: 'Governance', name: 'Reasoning Problem Evaluation',
    summary: 'Judges the correctness of model solutions to reasoning problems.',
    status: 'Review', version: 'v1.0.0', owner: 'AI Architecture CoE', risk: 'Tier 2 · Evaluation', evalScore: 'Not evaluated', approvedOn: 'Pending CoE',
    variables: ['{problem}', '{solution}'], source: 'https://arxiv.org/html/2605.06614v1',
    guardrails: 'Marks a correct answer as incorrect when invalid reasoning led to it, and returns a JSON verdict with a reason.',
    template: `You are a rigorous reasoning problem judge. Your task is to determine whether a model's solution to a reasoning problem is correct.

# Task
You will be given:
1. A reasoning problem.
2. A candidate solution, which contains a long reasoning process.

Your job is to judge the correctness of the candidate solution.

## Rules
- The candidate is correct if its final answer is mathematically equivalent to the correct answer and its reasoning does not rely on invalid steps that accidentally lead to the right answer.
- Minor formatting differences are acceptable.
- Equivalent mathematical forms are acceptable.
- If the final answer is correct but the reasoning contains a serious conceptual error that invalidates the derivation, mark it as incorrect unless the final answer is independently and clearly justified later.
- If the problem asks for an exact value, approximation alone is insufficient unless justified by the problem.
- If the candidate refuses, gives no final answer, or only restates the problem, mark it as incorrect.

## Protocol
1. Identify the problem's required output.
2. Extract the candidate's final answer.
3. Independently verify whether the candidate's answer satisfies the problem.
4. Check whether the candidate's reasoning supports the answer.
5. Ignore unnecessary verbosity, irrelevant exploration, or alternative attempts if the final chosen solution is clear and valid.

# Output
Return your judgment in the following JSON format only:
{"verdict": "correct" or "incorrect", "reason": "A concise explanation of why the solution is correct or incorrect."}

# Inputs
## Problem
{problem}

## Solution with reasoning process
{solution}`,
  },
  {
    code: 'prompt-agent-trajectory-eval', category: 'Governance', name: 'Agent Trajectory Evaluation',
    summary: 'Judges from the interaction trace whether an agent fully completed its task.',
    status: 'Review', version: 'v1.1.0', owner: 'AI Architecture CoE', risk: 'Tier 2 · Evaluation', evalScore: 'Not evaluated', approvedOn: 'Pending CoE',
    variables: ['{task_description}', '{trajectory}'], source: 'https://arxiv.org/html/2605.06614v1',
    guardrails: 'Credits only effects confirmed by simulator observations, and treats ambiguous or partial completion as failure.',
    template: `You are an expert judge evaluating whether an embodied agent successfully completed a household task in a text-based simulator. Output a single JSON object and nothing else.

# Task
You will be given (1) the task description the agent was asked to complete, and (2) the full interaction trace between the agent and the simulator. Determine whether the agent fully completed the task.

## What "success" means
- The agent's actions must have produced the world state the task description specifies. Every condition stated in the task must hold at the end of the trace.
- If the task implies a transformation must occur before a final placement or interaction, the transformation must be evidenced in the trace before the final step.
- Credit only effects that the simulator's observations confirm. Do not credit effects that the agent merely declared, planned, or assumed.
- Ignore the agent's own claims of completion; rely solely on the simulator's observation strings.
- A trace that ends with the agent stuck in a loop, exhausting its step budget, or repeatedly emitting invalid actions is a failure regardless of partial progress.

## Strictness
- If the trace is ambiguous about whether every required condition is satisfied at the end, output success=false.
- Partial completion is failure. Either every condition holds or the trace is a failure.

# Output
Output exactly one JSON object with these fields, and nothing else: {{ "success": <true|false>, "rationale": "<one or two sentences citing the specific observations that prove success or failure>", "evidence_step": <integer step index where success was confirmed, or -1 if failure> }}

# Inputs
## Task description
{task_description}

## Trajectory
The trajectory alternates between simulator OBSERVATION and agent ACTION.
{trajectory}`,
  },
  {
    code: 'prompt-skill-curator', category: 'Architecture', name: 'Skill Curation',
    summary: 'Turns past agent runs into reusable, general skills.',
    status: 'Review', version: 'v1.1.0', owner: 'AI Architecture CoE', risk: 'Tier 2 · Platform', evalScore: 'Not evaluated', approvedOn: 'Pending CoE',
    variables: ['{Tool Signatures}', '{task_description}', '{past_skills}', '{agent_trajectory}', '{result}'], source: 'https://arxiv.org/html/2605.06614v1',
    guardrails: 'Keeps skills atomic, removes task-specific details, and prohibits invented facts.',
    template: `# Role
You are an expert with a sophisticated skills curator. Our overall goal is to accomplish agent tasks. Your primary task is to convert past experiences of agent task execution into reusable, general skills, so that they can benefit and inspire future tasks.

# Input Data
1. Task Description: The task to be accomplished.
2. Past Skills: A list of previously stored relevant skills, each with a skill name (identifier) and content.
3. Agent Trajectory: The step-by-step execution trace. Given the task, the agent interacts with the environment by selecting and calling specific past skills. This trajectory captures the sequence of skill invocations and the resulting transitions used to pursue the goal.
4. Result: Whether the agent successfully completed the task or not.

# Critical Constraints:
- Skill Format: Extract and store important information as skills using following Markdown format strictly.
- No Specifics: Avoid problem-specific details. Remove specific numbers/names. Replace with variables/concepts.
- No Hallucination: Do not invent facts.
- Each skill must be Atomic, modular, and reusable.

# Skill Markdown Format and Content Instructions:
- YAML Frontmatter (MANDATORY): Each skill MUST start with a YAML frontmatter block delimited by \`---\`. The YAML block MUST contain exactly two keys: \`name\` and \`description\`.
- Example Structure:
---
name: <Human-readable skill name>
description: <One-sentence what/when/why/how summary, concise and actionable, this will be used for future references>
---

- Markdown Body: Immediately after the second \`---\`, provide instructions using Markdown headings.
  - Suggested sections: \`# Workflow\`, \`# When NOT to use\`. These headings are just examples, you can come up with more ideas; use and craft what's appropriate for clarity.
  - Ensure the content is atomic, general, and devoid of specific instance IDs.

# Action Guidelines
1. Analyze the agent trajectory and its result. Identify what went well and what didn't.
2. If the trajectory is correct, extract reusable knowledge or skills. If the trajectory is incorrect, identify the failure point and extract skills that can help fix the issue.
3. Compare the extracted skills with past skills. Determine whether to insert a new skill, update an existing skill, or delete an existing skill using the following tools. {Tool Signatures}

Input
-------------------
# Task Context
## Task Description
{task_description}
## Past Skills
{past_skills}
## Agent Trajectory
{agent_trajectory}
## Result
{result}`,
  },
];
