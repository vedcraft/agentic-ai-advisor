![Agentic AI Advisor](public/advisor-architecture.svg)

# Agentic AI Advisor

> Agentic and Generative AI maturity assessment, vendor-neutral technology selection, 14-layer reference architecture, and CFO-grade ROI modeling in one workspace.

## Overview

The **Agentic AI Advisor** turns a small set of business inputs into a defensible business case and target architecture for adopting Agentic and Generative AI. The app lands on `/dashboard`, with starting points for business case modeling, readiness, architecture, the enterprise agent platform, and an AI software factory.

- **Business case & ROI:** Per-use-case ROI, 3-year NPV, payback period, and capacity freed, all recomputed live from your assumptions.
- **Capability maturity assessment:** An 11-layer evaluation of current architecture and readiness.
- **Technology stack picker:** Vendor-neutral guidance across cloud providers and tooling.
- **Executive one-pager:** A printable, share-ready summary for leadership.
- **Tailored portfolio:** Optional OpenAI, Gemini, or Azure OpenAI generation from business context, priorities, and constraints.
- **Reference architecture:** A 14-layer builder with maturity-gap analysis, generated diagram, and bill of materials.

## Tech Stack

### Core Application

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5-443E38)

| Layer | Technology |
| :--- | :--- |
| **Framework & UI** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling & Components** | Tailwind CSS v4, shadcn/ui patterns, Lucide icons |
| **State & Validation** | Zustand 5, Zod |
| **Data Visualization** | Recharts |

### AI Agent Assitant & Integrations

- **LLM Providers (Configurable, customize as per your stack):** OpenAI, Google Gemini, Azure OpenAI (via AI SDK Azure)
- **Agent Runtime & Protocols:** CopilotKit Runtime, Model Context Protocol (MCP)
- **Decision & Research (Configurable):** TypeSafe / Jev, Microsoft Decision-1, Tavily

![CopilotKit](https://img.shields.io/badge/CopilotKit-Agent_Runtime-6B46C1)
![MCP](https://img.shields.io/badge/Model_Context_Protocol-2F6FEB)

### Data & Memory

> Data storage for this application (PostgreSQL using Neon) and Agentic Memory (short-term and long-term memory) provides optionality to ensure configurability as per your choice. For example - you can choose *Mem0* or any other memory & context provider.  

- **Relational Persistence (Pluggable, bring your own):** Neon PostgreSQL with versioned migrations (browser local storage fallback)
- **Workspace Memory (Pluggable, choose one):** Mem0, Zep
- **Context Graphs (Pluggable, choose one):** Neo4j, FalkorDB, Graphify Cloud (MCP)

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Neon](https://img.shields.io/badge/Neon_Postgres-00E699)
![Neo4j](https://img.shields.io/badge/Neo4j-4581C3?logo=neo4j&logoColor=white)
![Mem0](https://img.shields.io/badge/Mem0-Memory_Store-111111)

### Infrastructure & Observability

> Observability is configurable and you can choose any supported provider.

- **Tracing & Telemetry (Pluggable, choose one):** Langfuse, Braintrust
- **Runtime & Hosting:** Node.js 22+, Vercel
- **Security & Tooling:** HTTP Basic authentication, ESLint 9

![Langfuse](https://img.shields.io/badge/Langfuse-Tracing-111111)
![Braintrust](https://img.shields.io/badge/Braintrust-Tracing-111111)
![OpenTelemetry](https://img.shields.io/badge/OpenTelemetry-5A45FF?logo=opentelemetry&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22+-339933?logo=nodedotjs&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-9-4B32C3?logo=eslint&logoColor=white)

## Getting Started

```bash
yarn install   # install dependencies
yarn dev       # start dev server on http://localhost:3000
yarn build     # production build
yarn start     # serve production build
```