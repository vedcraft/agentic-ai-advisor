![Agentic AI Advisor](public/advisor-architecture.png)

# Agentic AI Advisor (for Engineering Leaders)

> Agentic AI and Generative AI Architecture Maturity Assessment + Technology Stack + Business Use-case ROI Analysis

![Agentic AI Advisor overview: guidance across the agentic AI journey, a 14-layer reference architecture and the Advisor's own architecture](public/advisor-overview.png)

## Video Demo

[![Watch the Agentic AI Advisor demo](https://img.youtube.com/vi/ea8hzalbQpc/maxresdefault.jpg)](https://youtu.be/ea8hzalbQpc)

## About

The **Agentic AI Advisor** is an engineering advisory toolkit that turns a handful of
business inputs into a CxO-grade business case for adopting Agentic and Generative
AI. In one workspace it produces:

- **Business case & ROI** — per-use-case ROI, 3-year NPV, payback period, and
  capacity freed, all derived from a live financial model.
- **Capability maturity assessment** — an eleven-layer evaluation of your current
  architecture and readiness.
- **Technology stack picker** — vendor-neutral guidance on the stack to build.
- **Executive one-pager** — a printable, share-ready summary for leadership.
- **Tailored portfolio** — optional OpenAI, Gemini, or Azure OpenAI generation
  from business context, priorities, and constraints.
- **Reference architecture** — a 14-layer builder, maturity-gap analysis,
  generated diagram, and bill of materials.

## Key Capabilities

### Enterprise Reference Architecture Formulation

> A guided workflow for engineering leaders to build, assess current-state architecture and organizational readiness, and formulate a target-state Agentic AI architecture.

- **11-Layer Maturity Assessment:** Evaluate current readiness and priority gaps across four core domains (Control Plane, Enterprise Context, Agentic Mesh, and Governance), mapped to an Agentic Transformation ladder.
- **Architecture Decision Register (ADRs):** Review, compare, and record 41 high-impact decisions across cloud topology, sovereignty, gateways, model sourcing, and security with explicit trade-offs.
- **Vendor-Neutral Tech Stack Selection:** Map each of the 11 capability layers to preferred cloud and tooling options (Azure, AWS, GCP, or pluggable third-party providers) while maintaining portability.
- **Decision-Backed 14-Layer Reference Architecture:** Automatically project your ADR and tech stack choices into a 5-plane, 14-layer target architecture diagram with a closed feedback loop.
- **Executive Traceability:** Connect business case assumptions, maturity baselines, and target architecture decisions into a share-ready executive summary

### Enterprise Control Plane Blueprint

> Elevating enterprise-level building blocks for Agentic AI governance.

A dedicated target operating architecture view for discovering, governing, and improving enterprise agents at scale. *(Blueprint view only: does not act as a live registry, gateway, policy editor, or runtime.)*

- **Governed Operating Loop:** `Discover` → `Authorize` → `Execute` → `Observe` → `Improve`
- **Agent Registry & Control Center:** System of record for agent ownership, lifecycle, risk tier, guardrails, and scorecards.
- **MCP Registry:** Governed inventory of MCP servers, exposed tools, endpoints, scopes, and version history.
- **Enterprise Skills Registry:** Versioned, reusable skills mapped to approved MCP tools, instructions, and promotion evidence.
- **Approved Prompt Registry:** Governed prompt templates with required variables, evaluation scores, and guardrails. Sample records, but approved ones can be pinned to this app's own prompts in **Settings → Prompts**.

### AI Software Factory

> A guided, evidence-driven delivery loop based on Anthropic's **[AI-SDLC Playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook)** for building an AI-native software factory practices in an enterprise with **bounded autonomy**.

- **Six-Stage Governed Lifecycle:** Progress from *Plan, Design, Build, Test, Deploy,* and *Maintain* in a closed learning loop where humans govern every gate.
- **Artifact-Driven Handoffs:** Every stage commits a reviewed Markdown artifact (`intent.md` → `spec.md` → `plan.md + diff` → test/eval evidence → release record → incident record) that feeds the next stage with full traceability.
- **Risk-Scored Scope Selection:** Evaluate candidate work areas across *Verify*, *Reproduce*, and *Blast Radius* before allowing agents to touch a repository.
- **Decision-Model Charter Pressure-Testing:** Automatically assess autonomy tier (starting at supervised Level 4), pilot readiness, and missing evidence with a deterministic checklist fallback.
- **Skills vs. Hard Guardrails:** Separate advisory skills from non-negotiable enforcement rules (required tests, protected paths, secret scanning, and release approvals).
- **Vendor-Neutral Execution:** Ground the factory in Advisor-seeded use cases or your own enterprise scenarios without locking into a single model or CI/CD provider.

### In-Wizard AI Assistant (CopilotKit)

> Always-on AI Assistant grounded in enterprise context using the **Enterprise Context Graph**.

- A context-aware **CopilotKit** assistant runs alongside every guided wizard step (Use Cases, Maturity Assessment, ADRs, Tech Stack, Reference Architecture, and AI Software Factory stages).
- It reads live workspace state via `useAgentContext`, invokes Zod-validated backend tools (`saveMemory`, `retrieveMemory`, `queryEnterpriseContextGraph`), and proposes structured updates via `useFrontendTool` with human-in-the-loop approval before committing stage artifacts.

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

### AI Agent Assistant & Integrations

![CopilotKit](https://img.shields.io/badge/CopilotKit-Agent_Runtime-6B46C1)
![MCP](https://img.shields.io/badge/Model_Context_Protocol-2F6FEB)

- **LLM Providers (Configurable, bring your own):** OpenAI, Google Gemini, Azure OpenAI (via AI SDK Azure)
- **Agent Runtime & Protocols:** CopilotKit Runtime, Model Context Protocol (MCP)
- **Decision & Research (Optional):** TypeSafe / Jev, Microsoft Decision-1, Tavily

### Data & Memory

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Neon](https://img.shields.io/badge/Neon_Postgres-00E699)
![Neo4j](https://img.shields.io/badge/Neo4j-4581C3?logo=neo4j&logoColor=white)
![Mem0](https://img.shields.io/badge/Mem0-Memory_Store-111111)

> Data storage (Neon PostgreSQL) and Agentic AI memory (short-term and long-term) are modular and configurable. Swap in Mem0 or another supported memory and context provider to fit your environment.

- **Relational Persistence (Pluggable, bring your own):** Neon PostgreSQL with versioned migrations (browser local storage fallback)
- **Workspace Memory (Pluggable, choose one):** Mem0, Zep
- **Context Graphs (Pluggable, choose one):** Neo4j, FalkorDB, Graphify Cloud (MCP)

### Infrastructure & Observability

![Langfuse](https://img.shields.io/badge/Langfuse-Tracing-111111)
![Braintrust](https://img.shields.io/badge/Braintrust-Tracing-111111)
![OpenTelemetry](https://img.shields.io/badge/OpenTelemetry-5A45FF?logo=opentelemetry&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?logo=nodedotjs&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-9-4B32C3?logo=eslint&logoColor=white)

> Observability is optional and configurable. Bring any supported tracing provider.

- **Tracing & Telemetry (Pluggable, choose one):** Langfuse, Braintrust (via OpenTelemetry OTLP)
- **Runtime & Hosting:** Node.js 24.x, Vercel
- **Security & Tooling:** Auth0 authentication, ESLint 9

## Documentation and contributing

Start at the [documentation index](docs/README.md). To change the code, read [Contributing](CONTRIBUTING.md) and [How to make common changes](docs/how-to.md). Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md). Licensed under [Apache 2.0](LICENSE).

## Getting Started

### Set up environment variables

Use Node.js 24.x and Yarn Classic.

```bash
cp .env.example .env
```

```dotenv
# Sign-in (required)
APP_BASE_URL=http://localhost:3000
AUTH0_DOMAIN=
AUTH0_CLIENT_ID=
AUTH0_CLIENT_SECRET=
AUTH0_SECRET=

# AI chat and recommendations (provider defaults to OpenAI)
AI_PROVIDER=openai
OPENAI_API_KEY=

# Saved workspaces (optional; browser local storage otherwise)
DATABASE_URL=
```

With `DATABASE_URL` set, run `yarn db:migrate`.

In your Auth0 Regular Web Application, allow `http://localhost:3000/auth/callback` as a callback URL, and `http://localhost:3000` as a logout URL and web origin.

Everything else is optional. See [Configuration](docs/wiki/Configuration.md) for model and decision providers, saved user API keys, memory, context graphs, observability and Google Analytics.

### Terms, privacy and data deletion

Signed-in users must accept the Terms and Conditions before using the app. Acceptance is recorded in Postgres (`terms_acceptances`); without `DATABASE_URL` it is kept only in a signed cookie. Run `yarn db:migrate` before deploying to an existing database, or users cannot get past the acceptance dialog.

Users can download or delete their data from `/account`. Set `NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL` to the address that receives privacy requests. The text in `src/app/terms` and `src/app/privacy` is written for the Vedcraft LLC hosted demo: if you run your own deployment, replace it, and have it reviewed by a lawyer. Bump `TERMS_VERSION` in `src/lib/legal.ts` to ask everyone to accept again.

### Run locally

```bash
yarn install --frozen-lockfile
yarn dev
```

Open <http://localhost:3000>. Use `yarn build` and `yarn start` to run a production build locally.
