// SPDX-License-Identifier: Apache-2.0
// Both views persist by position. Append statements within each level.
const checklists = [
  [ // 01
    [
      {"caption": "First call", "statement": "People or systems can call at least one agent or model, even if only by hand"},
    ],
    [
      {"caption": "API endpoints", "statement": "Agents are called through documented API endpoints"},
      {"caption": "Authentication", "statement": "Every endpoint requires authentication"},
    ],
    [
      {"caption": "Chat", "statement": "Users can start agents from a chat or conversational channel"},
      {"caption": "Events", "statement": "Business events can start agents"},
      {"caption": "Caller identity", "statement": "Each call carries the identity of its own user or service, with no shared keys"},
    ],
    [
      {"caption": "Single entry", "statement": "All channels go through one entry point"},
      {"caption": "Federation", "statement": "Identity is federated across those channels"},
      {"caption": "Event backbone", "statement": "A shared event backbone connects agents to other systems"},
    ],
  ],
  [ // 02
    [
      {"caption": "Proxy", "statement": "Some model calls go through a proxy or have a rate limit"},
    ],
    [
      {"caption": "Gateway", "statement": "All model calls go through one central gateway"},
      {"caption": "Routing", "statement": "The gateway routes requests between models"},
      {"caption": "Cost tracking", "statement": "Model cost is tracked"},
    ],
    [
      {"caption": "Quotas", "statement": "Token quotas are enforced by policy for each team or application"},
      {"caption": "Model selection", "statement": "Routing picks a model by task, cost or risk"},
      {"caption": "Semantic cache", "statement": "Repeated requests are served from a semantic cache"},
    ],
    [
      {"caption": "Live routing", "statement": "Routing adapts to live cost, latency or quality"},
      {"caption": "Budgets", "statement": "Requests are stopped or downgraded when a budget is used up"},
      {"caption": "MCP / A2A", "statement": "The gateway also governs MCP or A2A traffic"},
    ],
  ],
  [ // 03
    [
      {"caption": "Prompts", "statement": "At least one use case sends prompts to a model"},
    ],
    [
      {"caption": "Templates", "statement": "Prompts follow shared, structured templates"},
      {"caption": "Task steps", "statement": "Prompts break complex tasks into steps"},
    ],
    [
      {"caption": "Self-checks", "statement": "Agents plan, act and check their own results"},
      {"caption": "Domain rules", "statement": "Domain rules are kept as code outside the prompt"},
    ],
    [
      {"caption": "Strategies", "statement": "Agents choose between several reasoning strategies"},
      {"caption": "Model choice", "statement": "Reasoning models are selected at run time by task"},
      {"caption": "Rollback", "statement": "Policies and rules are versioned and can be rolled back"},
    ],
  ],
  [ // 04
    [
      {"caption": "Search", "statement": "AI can search some of our content or keep context within a session"},
    ],
    [
      {"caption": "Retrieval", "statement": "Answers are grounded in our documents through retrieval (RAG)"},
      {"caption": "Indexing", "statement": "Documents are chunked and indexed by a repeatable pipeline"},
    ],
    [
      {"caption": "Reranking", "statement": "Agents decide what to retrieve and results are reranked"},
      {"caption": "Citations", "statement": "Answers cite their sources"},
      {"caption": "Session memory", "statement": "Session memory is stored and reused"},
    ],
    [
      {"caption": "Memory types", "statement": "Working, semantic, episodic and procedural memory are kept separately"},
      {"caption": "Retention", "statement": "Memory has retention, correction and deletion rules"},
    ],
  ],
  [ // 05
    [
      {"caption": "Chaining", "statement": "At least one flow chains several prompts or agent steps"},
    ],
    [
      {"caption": "Framework", "statement": "Teams use one agreed orchestration framework"},
      {"caption": "Retries", "statement": "Workflows handle errors and retries"},
    ],
    [
      {"caption": "Workflows", "statement": "Multi-agent workflows are defined declaratively"},
      {"caption": "Approval", "statement": "Defined steps wait for human approval"},
      {"caption": "Checkpoints", "statement": "Workflows resume from a checkpoint after a failure"},
    ],
    [
      {"caption": "Tuning", "statement": "Evaluation results are used to tune workflows"},
      {"caption": "Portability", "statement": "Workflows can move to another framework without a rewrite"},
    ],
  ],
  [ // 06
    [
      {"caption": "Tool calls", "statement": "At least one agent calls an API or tool"},
    ],
    [
      {"caption": "Schemas", "statement": "Tools have structured input and output schemas"},
      {"caption": "Permissions", "statement": "Tool credentials are limited to what the tool needs"},
    ],
    [
      {"caption": "MCP registry", "statement": "Tools are published in a governed registry through MCP"},
      {"caption": "Authorization", "statement": "Each tool has its own authorization"},
      {"caption": "Versions", "statement": "Tools are versioned"},
    ],
    [
      {"caption": "Shared registry", "statement": "The registry is shared across teams or business units"},
      {"caption": "Review", "statement": "New tools pass a review and a supply-chain scan"},
      {"caption": "Delegation", "statement": "Agents can delegate work to other agents through A2A"},
    ],
  ],
  [ // 07
    [
      {"caption": "Experiment", "statement": "We have tried a knowledge graph in at least one experiment"},
    ],
    [
      {"caption": "Ontology", "statement": "A basic ontology defines our main business entities"},
      {"caption": "Relationships", "statement": "Relationships between those entities are recorded"},
    ],
    [
      {"caption": "Ownership", "statement": "The graph has an owner and change control"},
      {"caption": "Natural language", "statement": "Users can query it in natural language"},
      {"caption": "Linked facts", "statement": "Agents answer questions that need several linked facts"},
    ],
    [
      {"caption": "Enterprise scope", "statement": "One ontology covers the whole enterprise"},
      {"caption": "Write-back", "statement": "Agents can write approved updates back to the graph"},
      {"caption": "Lineage", "statement": "Lineage is captured automatically"},
    ],
  ],
  [ // 08
    [
      {"caption": "Extraction", "statement": "Data can be extracted for AI, even if by hand"},
    ],
    [
      {"caption": "Warehouse", "statement": "Main data sets are in one warehouse or lake"},
      {"caption": "Access rules", "statement": "Data has owners and access rules"},
    ],
    [
      {"caption": "Lakehouse", "statement": "A lakehouse serves both analytics and AI"},
      {"caption": "Vector search", "statement": "Vector search is part of the data platform"},
      {"caption": "Natural language", "statement": "Users can query data in natural language"},
      {"caption": "Lineage", "statement": "Data lineage is recorded"},
    ],
    [
      {"caption": "Open formats", "statement": "Data is kept in open table formats"},
      {"caption": "Federation", "statement": "Data can be queried across clouds without copying it"},
      {"caption": "Live data", "statement": "Real-time data is available to agents"},
    ],
  ],
  [ // 09
    [
      {"caption": "Input filters", "statement": "Some AI inputs are filtered or checked"},
    ],
    [
      {"caption": "Guardrails", "statement": "Guardrails check both inputs and outputs"},
      {"caption": "Identity", "statement": "Every agent has its own identity"},
      {"caption": "DLP", "statement": "Data loss prevention (DLP) covers AI traffic"},
    ],
    [
      {"caption": "Coverage", "statement": "Guardrails cover every layer, from user input to tool calls and output"},
      {"caption": "Enforcement", "statement": "Policies are enforced while agents run"},
      {"caption": "Isolation", "statement": "Agents are isolated from each other"},
    ],
    [
      {"caption": "Authorization", "statement": "Every call between agents is authorized"},
      {"caption": "Red teaming", "statement": "Red teaming runs continuously"},
      {"caption": "Response", "statement": "Threats trigger an automated response"},
    ],
  ],
  [ // 10
    [
      {"caption": "Logging", "statement": "AI requests or errors are logged"},
    ],
    [
      {"caption": "Tracing", "statement": "Each agent step is traced"},
      {"caption": "Cost tracking", "statement": "Cost is tracked per request or agent"},
      {"caption": "Human review", "statement": "People evaluate output samples"},
    ],
    [
      {"caption": "Full traces", "statement": "Traces cover the whole request, including tools and models"},
      {"caption": "Scoring", "statement": "Outputs are scored automatically"},
      {"caption": "Release gates", "statement": "A failed evaluation blocks a release"},
    ],
    [
      {"caption": "Regressions", "statement": "Quality regressions are detected automatically"},
      {"caption": "Red teaming", "statement": "Red-team results feed into evaluations"},
      {"caption": "Production data", "statement": "Production traces are added to the evaluation sets"},
    ],
  ],
  [ // 11
    [
      {"caption": "Compute", "statement": "Agents run on compute that we manage or rent"},
    ],
    [
      {"caption": "Containers", "statement": "Agents run in containers"},
      {"caption": "CI/CD", "statement": "Deployment is automated through CI/CD"},
    ],
    [
      {"caption": "Event scaling", "statement": "Agents scale on events without always-on servers"},
      {"caption": "Recovery", "statement": "Long-running workflows survive restarts"},
      {"caption": "Sandbox", "statement": "Generated code runs in a sandbox"},
    ],
    [
      {"caption": "Autoscaling", "statement": "The runtime scales automatically with demand"},
      {"caption": "Evaluations", "statement": "Deployment requires passing evaluations"},
      {"caption": "Failure tests", "statement": "Failure recovery is tested regularly"},
      {"caption": "Cost awareness", "statement": "Scheduling takes cost into account"},
    ],
  ],
];

export function maturityChecklist(index) {
  return checklists[index];
}
