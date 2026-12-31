![Agentic AI Advisor](public/advisor-architecture.png)

# Agentic AI Advisor (for Engineering Leaders)

> Architecture maturity assessment, technology selection and use case ROI for agentic and generative AI

![Agentic AI Advisor overview: planning guidance, a 14-layer reference architecture and the Advisor's own architecture](public/advisor-overview.png)

## Video Demo

[![Watch the Agentic AI Advisor demo](https://img.youtube.com/vi/ea8hzalbQpc/maxresdefault.jpg)](https://youtu.be/ea8hzalbQpc)

## About

The **Agentic AI Advisor** helps enterprise architects and engineering leaders
plan agentic and generative AI adoption. From your business inputs it produces:

- **Business case & ROI** — per-use-case ROI, 3-year NPV, payback period, and
  capacity freed, calculated from stated assumptions that you should validate.
- **Capability maturity assessment** — an eleven-layer evaluation of your current
  architecture and readiness.
- **Technology stack picker** — vendor-neutral options for each capability layer.
- **Executive summary** — a one-page printable summary.
- **Generated use cases** — optional OpenAI, Gemini, or Azure OpenAI generation
  from business context, priorities, and constraints.
- **Reference architecture** — a 14-layer builder, maturity-gap analysis,
  generated diagram, and bill of materials.

## Key Capabilities

### Reference Architecture

> A guided workflow to assess the current architecture and define a target architecture for agentic AI.

- **11-Layer Maturity Assessment:** Record current and target maturity and the main gaps across four domains (Control Plane, Enterprise Context, Agentic Mesh, and Governance).
- **Architecture Decision Register (ADRs):** Review, compare, and record 41 decisions across cloud topology, sovereignty, gateways, model sourcing, and security with explicit trade-offs.
- **Vendor-Neutral Tech Stack Selection:** Map each of the 11 capability layers to preferred cloud and tooling options (Azure, AWS, GCP, or pluggable third-party providers) while maintaining portability.
- **14-Layer Reference Architecture:** Generate a 5-plane, 14-layer target architecture diagram from your ADR and tech stack choices.
- **Traceability:** The executive summary links business case assumptions, maturity baselines, and architecture decisions.

### Enterprise Control Plane Blueprint

> Building blocks for governing agents across the enterprise.

A target architecture view for registering, governing, and operating enterprise agents. *(Blueprint view only: does not act as a live registry, gateway, policy editor, or runtime.)*

- **Operating Cycle:** `Discover` → `Authorize` → `Execute` → `Observe` → `Improve`
- **Agent Registry & Control Center:** System of record for agent ownership, lifecycle, risk tier, guardrails, and scorecards.
- **MCP Registry:** Governed inventory of MCP servers, exposed tools, endpoints, scopes, and version history.
- **Enterprise Skills Registry:** Versioned, reusable skills mapped to approved MCP tools, instructions, and promotion evidence.
- **Approved Prompt Registry:** Governed prompt templates with required variables, evaluation scores, and guardrails. Sample records, but approved ones can be pinned to this app's own prompts in **Settings → Prompts**.

### AI Software Factory

> A guided delivery process based on Anthropic's **[AI-SDLC Playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook)** for using coding agents in enterprise software delivery with **bounded autonomy**.

- **Six-Stage Governed Lifecycle:** Progress from *Plan, Design, Build, Test, Deploy,* and *Maintain* with human approval at every gate.
- **Artifact-Driven Handoffs:** Every stage commits a reviewed Markdown artifact (`intent.md` → `spec.md` → `plan.md + diff` → test/eval evidence → release record → incident record) that feeds the next stage with full traceability.
- **Risk-Scored Scope Selection:** Evaluate candidate work areas across *Verify*, *Reproduce*, and *Blast Radius* before allowing agents to touch a repository.
- **Charter Review:** Use a decision model to assess autonomy tier (starting at supervised Level 4), pilot readiness, and missing evidence, with a deterministic checklist as fallback.
- **Skills and Guardrails:** Separate advisory skills from enforced rules (required tests, protected paths, secret scanning, and release approvals).
- **Vendor-Neutral Execution:** Start from an Advisor use case or your own scenario, without depending on a single model or CI/CD provider.

### In-Wizard AI Assistant (CopilotKit)

> An assistant in each wizard step that uses the **Enterprise Context Graph**.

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

### Run with Docker, no accounts needed

```bash
docker compose -f compose.local.yaml up --build
```

This runs the app, its database, context graph and sign-in on your computer, with an optional local model. Open <http://localhost:3000> and register. To deploy to your own server, use `compose.yaml`. See [Docker](docs/wiki/Docker.md).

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

### Root build commands

Use Node 24 and Yarn Classic from the repository root. Task v3 is optional. Run `task --list` to see the available targets.

| Task | Yarn | Result |
| --- | --- | --- |
| `task wasm` | `yarn build:wasm` | Build `interactive-maturity-model/build/index.html` and `build/maturity.wasm` inside the assessment folder, then copy the module to `public/maturity.wasm` |
| `task dev:wasm` | `yarn dev:wasm` | Build WASM and start the development server |
| `task build:all` | `yarn build:all` | Build WASM before the Next.js production build |
| `task mac` | `yarn build:mac` | Package the offline macOS app with Swift and WebKit |
| `task typecheck` | `yarn typecheck` | Generate route types and check TypeScript |
| `task test` | `yarn test` | Run journey and ADR suites |
| `task` or `task ci` | `yarn install --frozen-lockfile` then `yarn ci` | Install, lint, typecheck, test and build Next.js |
| `task ci:wasm` | `yarn install --frozen-lockfile`, `yarn build:wasm`, then `yarn ci` | Run the pipeline with a fresh assessment build |

WASM builds require Blood and a WebAssembly linker. See the [assessment build guide](interactive-maturity-model/README.md) for prerequisites. Standard `yarn dev` and `yarn build` use existing public assets. The repository includes `public/maturity.wasm`. After editing Blood sources, run `yarn build:wasm` and commit the updated module with the source changes. The default tasks do not deploy or run database migrations.
