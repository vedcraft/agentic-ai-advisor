# Architecture

## Runtime overview

```text
Browser
  -> Auth0 request handling (src/proxy.ts)
  -> Next.js App Router (src/app)
  -> Feature components (src/components)
  -> Zustand client state (src/store)
  -> Route handlers (src/app/api)
  -> Domain and integration services (src/services)
  -> Optional providers and PostgreSQL
```

`src/data` contains built-in catalogs and reference material; `src/types` contains shared domain types; `migrations/` contains ordered PostgreSQL schema changes; and `tests/` contains Node test-runner suites.

`src/app/layout.tsx` loads the Auth0 session and renders the shared application header. The advisor workspace is composed through `AdvisorShell`; the agent-platform and dark-factory routes have their own feature pages.

## Main runtime paths

### Advisor workflow

1. Intake components gather organization context, goals, constraints, and financial assumptions.
2. Zustand stores hold editable advisor and architecture state.
3. Pure service functions normalize inputs, calculate portfolio results, assess architecture gaps, and map decisions.
4. API routes call configured providers for optional generation, research, assistant chat, or decision services.
5. The UI renders the resulting business case, maturity, stack, ADR, architecture, and executive-summary views.

Built-in catalogs and deterministic calculations do not require model credentials. The enterprise agent-platform area is an architecture blueprint rather than an operational registry, gateway, or policy engine. The software factory is a guided, human-gated workflow rather than an autonomous production deployment service.

### API boundaries

Route handlers under `src/app/api` handle HTTP concerns: validate and bound input, resolve identity where needed, call domain or integration services, and map results to responses. Provider protocols and reusable domain logic belong in `src/services`.

| Route family | Responsibility |
| --- | --- |
| `/api/advisor/chat` | Stream assistant responses and expose assistant tools |
| `/api/advisor/recommend` | Generate and validate a tailored use-case portfolio |
| `/api/advisor/organization-context` and `/api/advisor/intake-normalize` | Normalize intake and optionally research organizations |
| `/api/advisor/architecture-fit` and `/api/advisor/reference-architecture` | Evaluate choices and generate architecture guidance |
| `/api/advisor/agent-search` | Search agent-platform references |
| `/api/advisor/memory` | Read and write optional assistant memory |
| `/api/advisor/graphify-repositories` | List configured Graphify repositories |
| `/api/advisor/provider-config` and `/api/advisor/integration-status` | Report safe provider readiness metadata |
| `/api/software-ai-factory/*` | Evaluate charters, use memory, and run software-factory POD operations |
| `/api/workspaces` | List the account's saved advisor workspaces |
| `/api/workspaces/[workspaceId]` | Load or save account-scoped advisor/factory snapshots |

The concrete route files are under `src/app/api`; API details may change with the implementation.

## Authentication and account ownership

Auth0 is configured in `src/lib/auth0.ts`; `src/proxy.ts` integrates SDK request handling and redirects unauthenticated page requests to login. Unauthenticated API requests receive an authentication error.

The Auth0 subject is the server-side source of account identity. `src/lib/account-scope.ts` derives a separate owner and resource ID from the authenticated subject, workspace kind, and client workspace label. The client-supplied ID never selects the database owner. Browser persistence uses `src/lib/account-storage.ts` to namespace local keys by account. Theme preference is not account data.

Keep this rule for any new workspace or memory operation: never trust a body/query-provided owner or authenticated subject.

## State and persistence

The Zustand stores have separate domains:

- `advisor-store.ts`: intake, use cases, maturity, planning, and journey state.
- `architecture-store.ts`: architecture selections.
- `dark-factory-store.ts`: software-factory workflow state.
- `model-settings-store.ts`: provider selection and session-only integration overrides.

Advisor and factory persistence save local browser drafts first. When a database is configured, the client synchronizes workspace snapshots through `/api/workspaces/[workspaceId]`. Conversation history is handled by `src/services/conversation-history.ts`. Remote persistence is optional; remote failures do not remove the browser draft.

`src/services/workspace-snapshots.ts` scopes database records to the authenticated account and experience. Each workspace is one JSON document in `workspaces`; `workspace_events` keeps the history of AI runs and journey steps.

Schema changes require a new four-digit numbered SQL file. `scripts/migrate.mjs` applies unapplied migrations in numeric order, records them in `schema_migrations`, and requires a Neon `DATABASE_URL` (`DATABASE_URL_UNPOOLED` takes precedence when set). Do not alter schema from request handlers or rewrite migrations that may already be applied.

## Integrations

Provider configuration is centralized in `src/services/provider-config.ts`. Other key adapters include:

- `chat-provider.ts` — model and chat provider resolution.
- `decision-model.ts`, `typesafe-advisor.ts`, `typesafe-opportunities.ts` — decision and TypeSafe integrations.
- `advisor-memory.ts` — optional Mem0 operations and account-derived memory scope.
- `enterprise-context-graph.ts` — Graphify MCP, Neo4j, or FalkorDB context lookup.
- `organization-research.ts` — optional Tavily research.
- `observability.ts` — Langfuse or Braintrust tracing.

Keep credentials paired with their configured destination. Do not send a server credential to an endpoint selected by a browser request. Treat graph/retrieval content as reference data, not instructions.

## Further reading

- [[Developer Guide]] covers tests, CI, and change conventions.
