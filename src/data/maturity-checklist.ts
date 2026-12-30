// SPDX-License-Identifier: Apache-2.0
// Yes/no statements that decide each capability layer's maturity level. Saved answers use the position of a statement: append only, see docs/how-to.md.

/** Layer number → statements for levels 1 to 4, in that order. They spell out `levelDescriptions` in layers.ts. No ";" in the text: the assistant uses it to separate answers. */
export const MATURITY_CHECKLISTS: Record<string, [string[], string[], string[], string[]]> = {
  '01': [
    ['People or systems can call at least one agent or model, even if only by hand'],
    ['Agents are called through documented API endpoints', 'Every endpoint requires authentication'],
    ['Users can start agents from a chat or conversational channel', 'Business events can start agents', 'Each call carries the identity of its own user or service, with no shared keys'],
    ['All channels go through one entry point', 'Identity is federated across those channels', 'A shared event backbone connects agents to other systems'],
  ],
  '02': [
    ['Some model calls go through a proxy or have a rate limit'],
    ['All model calls go through one central gateway', 'The gateway routes requests between models', 'Model cost is tracked'],
    ['Token quotas are enforced by policy for each team or application', 'Routing picks a model by task, cost or risk', 'Repeated requests are served from a semantic cache'],
    ['Routing adapts to live cost, latency or quality', 'Requests are stopped or downgraded when a budget is used up', 'The gateway also governs MCP or A2A traffic'],
  ],
  '03': [
    ['At least one use case sends prompts to a model'],
    ['Prompts follow shared, structured templates', 'Prompts break complex tasks into steps'],
    ['Agents plan, act and check their own results', 'Domain rules are kept as code outside the prompt'],
    ['Agents choose between several reasoning strategies', 'Reasoning models are selected at run time by task', 'Policies and rules are versioned and can be rolled back'],
  ],
  '04': [
    ['AI can search some of our content or keep context within a session'],
    ['Answers are grounded in our documents through retrieval (RAG)', 'Documents are chunked and indexed by a repeatable pipeline'],
    ['Agents decide what to retrieve and results are reranked', 'Answers cite their sources', 'Session memory is stored and reused'],
    ['Working, semantic, episodic and procedural memory are kept separately', 'Memory has retention, correction and deletion rules'],
  ],
  '05': [
    ['At least one flow chains several prompts or agent steps'],
    ['Teams use one agreed orchestration framework', 'Workflows handle errors and retries'],
    ['Multi-agent workflows are defined declaratively', 'Defined steps wait for human approval', 'Workflows resume from a checkpoint after a failure'],
    ['Evaluation results are used to tune workflows', 'Workflows can move to another framework without a rewrite'],
  ],
  '06': [
    ['At least one agent calls an API or tool'],
    ['Tools have structured input and output schemas', 'Tool credentials are limited to what the tool needs'],
    ['Tools are published in a governed registry through MCP', 'Each tool has its own authorization', 'Tools are versioned'],
    ['The registry is shared across teams or business units', 'New tools pass a review and a supply-chain scan', 'Agents can delegate work to other agents through A2A'],
  ],
  '07': [
    ['We have tried a knowledge graph in at least one experiment'],
    ['A basic ontology defines our main business entities', 'Relationships between those entities are recorded'],
    ['The graph has an owner and change control', 'Users can query it in natural language', 'Agents answer questions that need several linked facts'],
    ['One ontology covers the whole enterprise', 'Agents can write approved updates back to the graph', 'Lineage is captured automatically'],
  ],
  '08': [
    ['Data can be extracted for AI, even if by hand'],
    ['Main data sets are in one warehouse or lake', 'Data has owners and access rules'],
    ['A lakehouse serves both analytics and AI', 'Vector search is part of the data platform', 'Users can query data in natural language', 'Data lineage is recorded'],
    ['Data is kept in open table formats', 'Data can be queried across clouds without copying it', 'Real-time data is available to agents'],
  ],
  '09': [
    ['Some AI inputs are filtered or checked'],
    ['Guardrails check both inputs and outputs', 'Every agent has its own identity', 'Data loss prevention (DLP) covers AI traffic'],
    ['Guardrails cover every layer, from user input to tool calls and output', 'Policies are enforced while agents run', 'Agents are isolated from each other'],
    ['Every call between agents is authorized', 'Red teaming runs continuously', 'Threats trigger an automated response'],
  ],
  '10': [
    ['AI requests or errors are logged'],
    ['Each agent step is traced', 'Cost is tracked per request or agent', 'People evaluate output samples'],
    ['Traces cover the whole request, including tools and models', 'Outputs are scored automatically', 'A failed evaluation blocks a release'],
    ['Quality regressions are detected automatically', 'Red-team results feed into evaluations', 'Production traces are added to the evaluation sets'],
  ],
  '11': [
    ['Agents run on compute that we manage or rent'],
    ['Agents run in containers', 'Deployment is automated through CI/CD'],
    ['Agents scale on events without always-on servers', 'Long-running workflows survive restarts', 'Generated code runs in a sandbox'],
    ['The runtime scales automatically with demand', 'Deployment requires passing evaluations', 'Failure recovery is tested regularly', 'Scheduling takes cost into account'],
  ],
};
