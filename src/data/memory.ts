// SPDX-License-Identifier: Apache-2.0
import { MemoryType } from '@/types';

// Taxonomy and vendor ratings sourced from the CoALA framework (Sumers et al.,
// Princeton, 2023 — arXiv:2309.02427) as curated in the agentic-ai-knowledge-base
// AgentMemory docs: one in-context working memory type, plus three long-term
// types that differ in *what kind of information* they store, not just how
// long they persist. Status badges map the docs' Technology Radar rings:
// Adopt -> GA, Trial -> Preview, Assess/Caution -> Gap.
//
// Backend/architecture entries (DynamoDB, ElastiCache, Neo4j AuraDB, MongoDB
// Atlas) are drawn from the AWS "Building Agentic Systems on AWS" memory
// module (aws.amazon.com/marketplace/build-learn/ai-agent-learning-series/
// agent-memory-systems), distilled in the same docs set's "AWS Memory
// Architecture Guide" section.

const EXPLICIT_IMPLICIT = (noun: string) => [
  { id: 'explicit', label: 'Explicit management', detail: `The agent calls a tool — e.g. save_memory(...) — to consciously store a ${noun}.` },
  { id: 'implicit', label: 'Implicit management', detail: 'A separate, smaller LLM monitors the conversation in the background and updates memory automatically.' },
];

export const MEMORY_TYPES: MemoryType[] = [
  {
    id: 'short-term',
    shortLabel: 'Short-term',
    label: 'Working (short-term) memory',
    tagline: 'The active state the agent is reasoning over right now',
    description:
      "The running conversation and scratchpad the model sees at inference time — everything currently in the LLM's context window. It is the only in-context memory type; the three long-term types below all live outside the context window and must be retrieved into working memory when needed.",
    example: 'Message history, active task state, recently retrieved documents, system instructions',
    secondaryLabel: 'Context management technique',
    secondaryOptions: [
      { id: 'sliding-window', label: 'Sliding window', detail: 'Keep only the last N messages, discard the oldest. Low latency, but forgets early context entirely.' },
      { id: 'token-trimming', label: 'Token trimming', detail: "Trim the minimum tokens needed to fit the model's limit. Maximizes context use; may cut off mid-thought." },
      { id: 'recursive-summary', label: 'Recursive summarization', detail: 'Condense older turns into a running summary. Preserves narrative context at the cost of fidelity and latency.' },
      { id: 'message-selection', label: 'Message selection', detail: 'A supervisor model retrieves only past messages relevant to the current query. Best for long, non-linear histories.' },
      { id: 'scratchpad', label: 'Scratchpad', detail: 'Dedicated space for intermediate thoughts/calculations, kept out of the visible conversation.' },
      { id: 'context-pinning', label: 'Context pinning', detail: 'Lock system instructions and core preferences so trimming never discards them. Recommended for all production agents.' },
    ],
    opts: [
      { vendor: 'LangGraph', name: 'LangGraph Checkpointer', note: 'Thread-scoped state; pause, resume, time-travel, fault tolerance', status: 'GA', category: 'third-party' },
      { vendor: 'AWS', name: 'Bedrock AgentCore Memory (short-term)', note: 'Adopt · fully managed session memory, zero backend ops', status: 'GA' },
      { vendor: 'AWS', name: 'Amazon DynamoDB (checkpointer backend)', note: 'Self-built: strongly consistent reads + conditional writes; survives failures in multi-step workflows', status: 'GA' },
      { vendor: 'AWS', name: 'Amazon ElastiCache / Redis Cloud', note: 'Self-built: sub-ms latency, TTL auto-expiry; best for high-throughput conversational agents', status: 'GA' },
      { vendor: 'Azure', name: 'Foundry Agent Service memory', note: 'Trial · session state for Foundry and Microsoft Agent Framework agents', status: 'Preview' },
      { vendor: 'Redis', name: 'Redis Agent Memory Server', note: 'Trial · working-memory tier with auto-promotion to long-term store', status: 'Preview', category: 'third-party' },
      { vendor: 'Letta', name: 'Letta (MemGPT) virtual context', note: 'Trial · OS-inspired paging between context window and archival storage', status: 'Preview', category: 'third-party' },
      { vendor: 'OpenAI', name: 'OpenAI Threads', note: 'Managed conversation history via API', status: 'GA', category: 'third-party' },
    ],
  },
  {
    id: 'semantic',
    shortLabel: 'Semantic',
    label: 'Long-term · Semantic memory',
    tagline: 'The "what is true" store — durable facts about users, entities and the world',
    description:
      'Preferences, canonical definitions and structured reference data the agent accumulates across all sessions, independent of when or how it was learned — e.g. "this user prefers Python", "product X costs $49".',
    example: 'User preferences, entity relationships, domain knowledge, organizational policy',
    secondaryLabel: 'Management style',
    secondaryOptions: EXPLICIT_IMPLICIT('fact'),
    opts: [
      { vendor: 'Mem0', name: 'Mem0', note: 'Adopt · auto-extracts & de-duplicates facts; ~54K stars, 14M+ downloads', status: 'GA', category: 'third-party' },
      { vendor: 'Graphiti', name: 'Graphiti (Zep)', note: 'Adopt · bi-temporal knowledge graph tracking how facts evolve', status: 'GA', category: 'third-party' },
      { vendor: 'AWS', name: 'Bedrock AgentCore Memory', note: 'Adopt · managed extraction into a semantic fact store', status: 'GA' },
      { vendor: 'GCP', name: 'Gemini platform Memory Bank', note: 'Trial · GCP-managed, per-user long-term facts and preferences', status: 'GA' },
      { vendor: 'Azure', name: 'Foundry Agent Service memory', note: 'Trial · Azure-native session + semantic memory', status: 'Preview' },
      { vendor: 'Cognee', name: 'Cognee', note: 'Trial · knowledge graph + vector hybrid; multi-hop relational reasoning', status: 'Preview', category: 'third-party' },
      { vendor: 'Neo4j', name: 'Neo4j AuraDB (Graph RAG)', note: 'Native vector index + Cypher traversal in one round-trip; earns its keep on many-to-many relationship queries', status: 'GA', category: 'third-party' },
      { vendor: 'MongoDB', name: 'MongoDB Atlas', note: 'Unified document + vector store; one query filters structured metadata and searches by embedding', status: 'GA', category: 'third-party' },
      { vendor: 'LangMem', name: 'LangMem', note: 'Assess · LangGraph-native semantic store; small community (~1.5K stars)', status: 'Gap', category: 'third-party' },
    ],
  },
  {
    id: 'episodic',
    shortLabel: 'Episodic',
    label: 'Long-term · Episodic memory',
    tagline: 'The "what happened" store — specific past experiences, time-indexed',
    description:
      'What happened in a prior session, what the user asked three weeks ago, how a similar task resolved last time — high-fidelity logs with timestamps and outcomes, retrieved as concrete precedent rather than distilled facts.',
    example: 'Past conversation summaries, tool-call outcomes, task execution histories',
    secondaryLabel: 'Management style',
    secondaryOptions: EXPLICIT_IMPLICIT('episode'),
    opts: [
      { vendor: 'Graphiti', name: 'Graphiti (Zep)', note: 'Adopt · time-stamped episodes in a temporal knowledge graph', status: 'GA', category: 'third-party' },
      { vendor: 'Mem0', name: 'Mem0', note: 'Adopt · episodic events alongside extracted semantic facts', status: 'GA', category: 'third-party' },
      { vendor: 'AWS', name: 'Bedrock AgentCore Memory', note: 'Adopt · raw event/episode retention with configurable retention', status: 'GA' },
      { vendor: 'Redis', name: 'Redis Agent Memory Server', note: 'Trial · semantic + keyword + hybrid search over past episodes', status: 'Preview', category: 'third-party' },
      { vendor: 'Hindsight', name: 'Hindsight', note: 'Trial · biomimetic "Experiences" store; SOTA on LongMemEval', status: 'Preview', category: 'third-party' },
      { vendor: 'LangMem', name: 'LangMem', note: 'Assess · episodic store + few-shot example retrieval', status: 'Gap', category: 'third-party' },
    ],
  },
  {
    id: 'procedural',
    shortLabel: 'Procedural',
    label: 'Long-term · Procedural memory',
    tagline: 'The "how to behave" store — rules, guidelines and learned procedures',
    description:
      'Unlike semantic memory (facts about the world), procedural memory encodes how the agent should act: which tools to prefer, what never to do, how to handle a customer — authored explicitly or extracted by a reflection process from episodic logs.',
    example: '"Always escalate billing disputes to a human", tool-preference rules, agent personas',
    secondaryLabel: 'Management style',
    secondaryOptions: EXPLICIT_IMPLICIT('rule'),
    opts: [
      { vendor: 'AGENTS.md', name: 'System prompt / AGENTS.md', note: 'Explicit rules baked into instructions — zero retrieval cost, consumes context tokens', status: 'GA' },
      { vendor: 'Anthropic', name: 'Claude Managed Agents — Dreaming', note: 'Trial · scheduled non-destructive consolidation of episodic logs into reusable learnings; Harvey reported ~6x task completion', status: 'Preview' },
      { vendor: 'Cognee', name: 'Cognee', note: 'Trial · derives relationships & ontologies as procedural signal', status: 'Preview', category: 'third-party' },
      { vendor: 'LangMem', name: 'LangMem', note: 'Assess · only OSS library with first-class procedural memory support', status: 'Gap', category: 'third-party' },
      { vendor: 'Fine-tune', name: 'Fine-tuned model weights', note: 'Bakes deeply ingrained procedures in for zero-latency access; slow to update', status: 'Preview' },
    ],
  },
];
