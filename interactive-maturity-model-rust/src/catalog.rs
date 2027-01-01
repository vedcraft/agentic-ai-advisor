// SPDX-License-Identifier: Apache-2.0
// Keep the workspace ordering and statement IDs stable.
pub struct Layer {
    pub short: &'static str,
    pub name: &'static str,
    pub domain: usize,
    pub guidance: [&'static str; 5],
}

pub const LAYERS: [Layer; 11] = [
    Layer {
        short: "Entry",
        name: "Entry & triggers",
        domain: 0,
        guidance: [
            "No invocation surface",
            "Manual API calls, shared keys",
            "Structured API endpoints with basic auth",
            "Conversational + API + event-driven, per-identity auth",
            "Unified multi-channel entry with identity federation and event backbone",
        ],
    },
    Layer {
        short: "Gateway",
        name: "LLM gateway & control plane",
        domain: 0,
        guidance: [
            "No gateway, direct model calls",
            "Basic proxy with simple rate limits",
            "Central gateway with routing and basic cost tracking",
            "Policy-based token governance, model routing, semantic cache",
            "Adaptive routing with protocol mediation, budget enforcement, A2A/MCP gateway",
        ],
    },
    Layer {
        short: "Reasoning",
        name: "Agent intelligence & reasoning",
        domain: 0,
        guidance: [
            "No AI reasoning",
            "Single-shot prompts, one general model",
            "Structured prompts with basic chain-of-thought",
            "Reasoning loops (plan-act-reflect) with domain rules as code",
            "Multi-strategy reasoning with dynamic model routing and versioned policy",
        ],
    },
    Layer {
        short: "Retrieval",
        name: "Context, retrieval & agent memory",
        domain: 1,
        guidance: [
            "No retrieval or memory",
            "Basic keyword search, session-only context",
            "Structured RAG with chunking, no cross-session memory",
            "Agentic retrieval with reranking, citations, and session memory",
            "Multi-tier memory (working + semantic + episodic + procedural) with lifecycle governance",
        ],
    },
    Layer {
        short: "Orchestration",
        name: "Agent orchestration & framework",
        domain: 2,
        guidance: [
            "No orchestration",
            "Ad-hoc prompt chaining, no checkpointing",
            "Single framework with basic workflows and error handling",
            "Declarative multi-agent with HITL gates, checkpointing, A2A",
            "Orchestration tuned from evaluation results, portable across frameworks",
        ],
    },
    Layer {
        short: "Tools",
        name: "Tools & integration",
        domain: 2,
        guidance: [
            "No tool integration",
            "Hard-coded API calls per agent, shared keys",
            "Structured tool schemas with basic auth scoping",
            "Governed tool registry via MCP, per-tool auth, versioning",
            "Federated tool registry with review gates, supply-chain scanning, A2A delegation",
        ],
    },
    Layer {
        short: "Context graph",
        name: "Enterprise context graph",
        domain: 1,
        guidance: [
            "No knowledge graph",
            "Isolated graph experiments, manual queries",
            "Basic ontology with simple entity relationships",
            "Governed knowledge graph with NL-to-query and multi-hop reasoning",
            "Enterprise-wide ontology with write-back, automated lineage, and cross-domain reasoning",
        ],
    },
    Layer {
        short: "Data platform",
        name: "Data platform",
        domain: 1,
        guidance: [
            "No unified data layer",
            "Fragmented data silos with manual ETL",
            "Consolidated warehouse/lake with basic governance",
            "Unified lakehouse with vector stores, NL-to-SQL, and lineage",
            "Governed data platform with open formats, cross-cloud federation and real-time serving",
        ],
    },
    Layer {
        short: "Security",
        name: "Security & guardrails",
        domain: 3,
        guidance: [
            "No AI-specific security",
            "Basic input filtering, shared identities",
            "Structured guardrails with per-agent identity and DLP",
            "7-layer guardrail taxonomy, runtime policy enforcement, agent isolation",
            "Per-call authorization between agents, continuous red teaming, and automated threat response",
        ],
    },
    Layer {
        short: "Observability",
        name: "Observability & evals",
        domain: 3,
        guidance: [
            "No observability",
            "Basic logging, no per-step traces",
            "Structured traces with cost tracking and manual evals",
            "End-to-end traces, automated scoring, eval-gated CI/CD",
            "Regression detection, red teaming and evaluation sets updated from production traces",
        ],
    },
    Layer {
        short: "Execution",
        name: "Execution fabric",
        domain: 2,
        guidance: [
            "No dedicated compute",
            "Always-on VMs, manual deployment",
            "Containerized with basic CI/CD, no checkpointing",
            "Event-driven serverless with durable workflows and sandboxed compute",
            "Autoscaling runtime with eval-gated deployment, tested failure recovery and cost-aware scheduling",
        ],
    },
];
pub const LEVELS: [&str; 5] = ["Not started", "Ad-hoc", "Defined", "Managed", "Optimized"];
pub const TITLES: [&str; 4] = [
    "AI control plane",
    "Enterprise context",
    "Agent runtime",
    "Governance",
];
pub const ICONS: [&str; 4] = [
    "M3 5h18v5H3z M3 14h18v5H3z M6 7.5h2 M6 16.5h2",
    "M4 6a8 3 0 1 0 16 0a8 3 0 1 0 -16 0 M4 6v12a8 3 0 0 0 16 0V6 M4 12a8 3 0 0 0 16 0",
    "M5 4l14 8-14 8z",
    "M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-5",
];
