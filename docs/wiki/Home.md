# Agentic AI Advisor

Agentic AI Advisor is a Next.js application for exploring enterprise agentic-AI readiness and turning business assumptions into an advisory portfolio, architecture, and executive summary.

## What the application provides

- Business-case scenarios, including estimated ROI, payback, and capacity impact.
- An eleven-layer capability maturity assessment and vendor-neutral technology selection.
- Architecture decision records and a decision-backed reference architecture.
- An enterprise agent-platform blueprint. This is an advisory view, not a live agent registry or runtime.
- A guided AI software-factory workflow with human-reviewed stages and evidence handoffs.
- An optional in-workspace assistant that can use configured model, memory, and enterprise context providers.

Financial and architecture outputs are planning guidance. Validate assumptions and decisions with the relevant business and engineering owners.

## Start here

- [[Getting Started]] — prerequisites, local setup, and Auth0 configuration.
- [[Docker]] — run everything on one computer, or deploy to your own server.
- [[Configuration]] — model providers, persistence, memory, graph, and observability settings.
- [[Architecture]] — application layers, request flow, identity, and persistence.
- [[Developer Guide]] — codebase map, tests, migrations, and contribution workflow.

## Application map

| Route | Purpose |
| --- | --- |
| `/dashboard` | Workspace entry point |
| `/workspace` | Advisor intake and workspace |
| `/agent-platform` | Enterprise agent-platform blueprint |
| `/software-ai-factory` | Software-factory kickoff and guided stages |

The application uses Next.js App Router, React, TypeScript, Tailwind CSS, and Zustand. Auth0 protects application routes. AI and data integrations are optional; without a database, workspace drafts use account-scoped browser storage.

## Source of truth

Wiki pages describe the current implementation; source code and `.env.example` remain authoritative. For implementation details, see the repository's [architecture guide](https://github.com/vedcraft/agentic-ai-advisor/blob/main/docs/architecture.md), [codebase guide](https://github.com/vedcraft/agentic-ai-advisor/blob/main/docs/codebase-guide.md), and numbered SQL migrations.
