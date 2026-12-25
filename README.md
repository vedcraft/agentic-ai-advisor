![Agentic AI Advisor](public/advisor-architecture.svg)

# Agentic AI Maturity Framework

> Agentic AI and Generative AI Architecture Maturity Assessment + Technology Stack + Business Use-case ROI Analysis

## About

The **Agentic AI Advisor** is a single-page advisory tool that turns a handful of
business inputs into a CFO-grade business case for adopting Agentic and Generative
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

The app lands on `/dashboard`, with starting points for business case,
readiness, architecture, the enterprise agent platform, and an AI software
factory.

All headline figures are recomputed on the fly from your assumptions, so you can
explore scenarios interactively.

## Tech stack

- **Next.js 16** (App Router) + **React 19**
- **Tailwind CSS v4**
- **Zustand 5** for state
- **TypeScript**

## Getting started

```bash
yarn install   # install dependencies
yarn dev       # start dev server on http://localhost:3000
yarn build     # production build
yarn start     # serve production build
```

Copy `.env.example` to `.env.local` to configure external services. The
reference catalog and planning screens work without external credentials.
Tailored generation needs one AI provider key. You can configure it on the
server or enter it in **Settings**. The same panel accepts optional Tavily,
TypeSafe/Jev, Mem0, Neon, and decision-model credentials for the current page
session. Empty fields use server configuration; credentials are not written to
browser storage. Reloading the page clears session overrides.

## Authentication

Auth0 handles account creation, sign-in, sign-out, and server sessions. Visitors
can choose **Sign in** or **Create account** on the login screen. App pages
redirect to sign-in when there is no session, and API requests without a valid
session return `401`. The Auth0 SDK uses `/auth/login`, `/auth/logout`, and
`/auth/callback`; keep the callback and logout URLs configured in the Auth0
application. Set the Auth0 entries in `.env.local` for local development or in
the deployment environment. `.env.example` lists supported names and generic
values. Set `AUTH0_DOMAIN` to the domain for your Auth0 tenant.

**Enterprise Context Graph:** In Settings, choose **Graphify Cloud**,
**FalkorDB**, or **Neo4j AuraDB**. Graphify Cloud connects to its hosted MCP
`query_graph` tool at `https://api.graphify.com/v1/mcp` using a read-scoped access
token entered in Settings or `ECG_MCP_TOKEN` on the server. Choose a Graphify
repository in Settings or set `ECG_GRAPHIFY_REPOSITORY` to its name or ID.
Neo4j and FalkorDB
can also use an MCP endpoint and tool name; without those, their existing
read-only database connections remain available. The Advisor Assistant calls
its `queryEnterpriseContextGraph` tool for architecture, design-practice,
standards, and enterprise-knowledge questions. Direct database queries match
node text through `name`, `title`, `description`, `summary`, or `content` and
return adjacent relationships. Add `sourceUrl` or `url` on a node for citations.
For public Graphify repositories with an `mkdocs.yml`, the tool also checks
its navigation titles and retrieves a matching Markdown page. This covers
documentation that the MCP graph has not indexed. The answer cites the source file.
Graph access is optional, and Mem0 remains the workspace memory store.

Run `yarn db:migrate` with `DATABASE_URL` to install the versioned PostgreSQL schema,
including the advisor and software factory tables.
See [the architecture guide](docs/architecture.md) for persistence and migration
behavior.
`DATABASE_URL` also enables Neon Postgres persistence for advisor use cases,
assessments, ADRs, tech stack choices, memory choices, chat turns, and software
factory state. Workspace snapshots retain draft UI state and are saved in the
same transaction as normalized rows. Existing snapshots backfill when opened.
Without Neon,
snapshots remain in this browser's local storage. Workspace IDs are random
browser-held UUIDs; this anonymous mode is intended for non-sensitive advisory
scenarios. `MEM0_API_KEY` optionally enables workspace-scoped memory. Opening
a saved use-case journey reads that workspace's memories from the Mem0 project
associated with the key. If a portfolio was generated before that project was
configured, use **Save this portfolio to Mem0** in the memory panel to add it
without generating again. A new Mem0 project cannot read memories from an
earlier project. Set `MEM0_PROJECT_ID` to the expected project ID to catch a
key from the wrong project; this ID does not choose the project by itself.
Settings also lets you select a server credential or provide a session key.
Set the same server-side variables in Vercel
Project Settings when deploying there.
Copilot conversations are cached in this browser's local storage. When Neon
Postgres is configured, the exact advisor and software-factory transcripts
also sync to a conversation table keyed by workspace ID, so each workspace
reopens its own history. The advisor uses a CopilotKit Built-in Agent with
Zod-defined `saveMemory` and `retrieveMemory` tools. It chooses when to use
Mem0 during conversation and reports the actual save result. Requested
assistant drafts are labeled as proposals rather than confirmed facts.
For complex portfolio and architecture questions, the agent can delegate to
focused specialist agents. Mem0 remains optional; chat and workspace history
continue to work without it.
`TYPESAFE_API_KEY` enables Jev (TypeSafe) for portfolio ranking, intake
normalization, architecture guidance, agent search, and workshop checks.
Those features use local or deterministic results when the service is not
configured. `TAVILY_API_KEY` enables public organization research during
intake; research is unavailable without Tavily. When both keys are set,
Jev can filter the Tavily evidence before it becomes advisor context.
`MICROSOFT_DECISION_API_KEY`, `MICROSOFT_DECISION_ENDPOINT`, and
`MICROSOFT_DECISION_DEPLOYMENT` optionally select Microsoft Decision-1 for
portfolio ranking instead of Jev. See `.env.example` for the full list.

**AI observability:** Set `LANGFUSE_PUBLIC_KEY` and `LANGFUSE_SECRET_KEY` to
send traces to Langfuse Cloud US (`https://us.cloud.langfuse.com`). The key
pair selects the Langfuse project; its project ID is not needed for ingestion.
The Langfuse tracing SDK records and exports Langfuse observations; set
`LANGFUSE_BASE_URL` to change the hosted endpoint. Braintrust uses the shared
OpenTelemetry trace path.
The Langfuse SDK requires Node.js 22 or newer.
Langfuse is selected automatically when both keys are present, or set
`OBSERVABILITY_PROVIDER=langfuse` explicitly. To use Braintrust Cloud, set
`OBSERVABILITY_PROVIDER=braintrust`, `BRAINTRUST_API_KEY`, and
`BRAINTRUST_PROJECT_ID` in `.env` (or `.env.local`), then restart `yarn dev`.
Braintrust receives traces through its [OTLP HTTP endpoint](https://www.braintrust.dev/articles/how-to-trace-strands-agents-on-amazon-bedrock-agentcore).
If only one provider has credentials, it is selected automatically; set
`OBSERVABILITY_PROVIDER` when both have credentials. Settings can switch providers, disable tracing, or
accept credentials for the current browser session. Traces cover the Advisor
and specialist agents, their memory and graph tools, portfolio generation,
Jev and Microsoft Decision calls, architecture guidance, and software factory
agents. Timing, provider, model, outcome, and reported token usage are recorded
when available. Braintrust receives structured OpenTelemetry GenAI input,
output, model, and token fields when content capture is enabled. Prompt and response content stays out of cloud traces unless
you enable **Capture prompt and response content** in Settings or set
`OBSERVABILITY_CAPTURE_CONTENT=true` on the server. No observability service
is required for local use.
With content capture enabled, each Advisor generation records the system prompt
given to CopilotKit, the role-labeled chat history, and the assistant reply.
The system prompt includes the workspace context. The conversation trace shows
the user and assistant turns. Workspace
and conversation IDs stay in trace metadata instead of appearing as a user
message in Langfuse's session replay.
To inspect the model prompt, open a new Advisor session in Langfuse, select
the **Azure OpenAI / OpenAI / Gemini generation** under its conversation trace,
and open **Input**. The first `system` message is the prompt supplied to
CopilotKit; subsequent messages are the conversation passed to the model.
Langfuse groups Advisor turns into a session keyed by the workspace and chat
thread, so reopening the same conversation continues its session. Software
Factory chat uses the factory workspace as its session. The session ID and
workspace metadata are copied onto every span for Langfuse filtering and are
also sent as generic session metadata when Braintrust is selected. Switch
providers with `OBSERVABILITY_PROVIDER` and the matching credentials.
In Braintrust, open the configured project’s Logs to inspect a conversation
trace; filter by `session.id` to find turns from one workspace chat.

Set `NEXT_PUBLIC_ENABLE_TECHNICAL_DETAILS=true` to show the configured
components and decision activity in the workspace. This client-visible flag
requires a rebuild after changing it.

The advisor and factory chat endpoints use Azure OpenAI when
`AZURE_OPENAI_API_KEY` and `AZURE_OPENAI_ENDPOINT` are configured without an
OpenAI key, or when `AI_PROVIDER=azure-openai`. Set `AZURE_OPENAI_DEPLOYMENT`
to the chat deployment name (`OPENAI_MODEL_ID` is accepted as a fallback).
Otherwise chat uses `OPENAI_API_KEY`. Mem0 recall is optional and does not
replace the model key. No third-party account is needed for the reference
catalog, financial model, maturity assessment, or manual architecture builder.

The POD handoff demo uses an installed Claude Code or Codex CLI during local
development. Hosted deployments use `OPENAI_API_KEY` for artifact generation
and do not execute a CLI on the server.

See [AGENTS.md](AGENTS.md) for coding-agent conventions and
[docs/architecture.md](docs/architecture.md) for the detailed system design.
Use the [codebase guide](docs/codebase-guide.md) to find the implementation
behind a feature or trace a common change through its route, component, store,
and service.

## License

See [LICENSE](LICENSE).
