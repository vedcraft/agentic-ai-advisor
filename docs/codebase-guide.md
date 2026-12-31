# Codebase guide

Use this page to find the implementation that owns a behavior before changing it. The [architecture guide](architecture.md) explains runtime flows and includes sequence diagrams. This guide maps those flows to source files and common maintenance tasks.

## Start at the route

Next.js route files in `src/app` compose pages and expose API handlers. Keep route handlers focused on HTTP concerns: parse request data, validate it, resolve authenticated identity, call a service, and map the result to a response. Put reusable domain logic in `src/services`.

### User-facing routes

| Route | Entry file | Main implementation |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Redirects into the signed-in experience |
| `/dashboard` | `src/app/dashboard/page.tsx` | Entry cards and saved workspace list |
| `/workspace` | `src/app/workspace/page.tsx` | Mounts the advisor shell |
| `/agent-platform` | `src/app/agent-platform/page.tsx` | Agent platform overview |
| `/agent-platform/governance` | `src/app/agent-platform/governance/page.tsx` | Governance detail |
| `/agent-platform/registry/[registry]` | `src/app/agent-platform/registry/[registry]/page.tsx` | Registry detail selected by route parameter |
| `/software-ai-factory` | `src/app/software-ai-factory/page.tsx` | Factory kickoff |
| `/software-ai-factory/*` | matching files under `src/app/software-ai-factory` | Factory journey stages |

`src/app/layout.tsx` is the shared server layout. It reads the Auth0 session and renders `src/components/layout/AppHeader.tsx` for signed-in users. `AdvisorShell.tsx` selects guided or tabbed mode. The page components under `src/components/tabs` render individual advisor work areas. `GuidedJourney.tsx` presents a sequence of those areas with guided navigation.

## Find behavior by concern

| Concern | Start here | Follow into |
| --- | --- | --- |
| Intake and assumptions | `components/layout/IntakeWizard.tsx` | `services/journey.ts`, `services/portfolio-input.ts`, `services/organization-research.ts` |
| Recommendation lifecycle | `app/api/advisor/recommend/route.ts` | `services/recommendation-state.ts`, `services/typesafe-advisor.ts`, `services/calculations.ts` |
| Financial results | `services/calculations.ts` | `data/use-cases.ts`, `data/presets.ts` |
| Maturity and architecture gap | `components/tabs/AssessDetail.tsx` | `services/maturity-checklist.ts`, `data/maturity-checklist.ts`, `services/architecture-gap.ts`, `data/layers.ts` |
| Architecture choices and diagram | `components/tabs/ArchitectureDetail.tsx` | `store/architecture-store.ts`, `types/architecture.ts`, `data/architecture-layers.ts` |
| Design decisions | `components/tabs/ADRWorkspace.tsx` | `services/adrs.ts`, `data/adrs.ts` |
| VC Advisor chat | `components/layout/AdvisorCopilot.tsx` | `app/api/advisor/chat/route.ts`, `services/chat-provider.ts`, `services/advisor-memory.ts` |
| Conversation serialization | `services/conversation-history.ts` | `components/layout/AdvisorCopilot.tsx`, `components/dark-factory/DarkFactoryCopilot.tsx` |
| Factory state and stages | `store/dark-factory-store.ts` | `types/dark-factory.ts`, `components/dark-factory/*`, `app/api/software-ai-factory/*` |
| Provider status and model settings | `components/layout/ModelSettingsPanel.tsx` | `store/model-settings-store.ts`, `services/provider-config.ts` |
| Application prompts | `components/layout/PromptSettingsSection.tsx` | `services/prompts.ts`, `services/saved-prompts.ts`, `data/prompt-registry.ts` |
| Authenticated identity | `lib/auth0.ts`, `proxy.ts` | `lib/account-scope.ts`, `app/layout.tsx` |
| Account-specific browser storage | `lib/account-storage.ts` | persistence and chat components |
| Database workspace access | `app/api/workspaces/[workspaceId]/route.ts` | `services/workspace-snapshots.ts` |
| Chat history storage | `app/api/workspaces/[workspaceId]/chat/route.ts` | `services/workspace-snapshots.ts`, `services/conversation-history.ts` |
| Schema updates | `migrations/` | `scripts/migrate.mjs` |

## Features that cut across files

| Feature | How it works | Start at |
| --- | --- | --- |
| Terms acceptance | The proxy refuses API calls until the current terms are accepted | `proxy.ts`, `lib/consent.ts`, `lib/legal.ts` |
| Demo mode | Accounts in `DEMO_USER_EMAILS` get simulated paid calls | `services/demo/`, `withSavedKeys` in `services/saved-keys.ts` |
| Saved API keys | Encrypted per user; the browser only names them | `services/saved-keys.ts`, `services/connections.ts` |
| Assistant request limits | History and context are trimmed to size | `services/chat-budget.ts` |
| Streaming answers | Source links are checked before the end of an answer is sent | `services/answer-stream.ts`, `services/chat-progress.ts` |
| Assistant actions | Form fills and ADR choices need the user's approval | `components/copilot/`, `services/screen-fields.ts` |
| Data export and deletion | Covers the database and Mem0 | `services/account-data.ts` |

To change something, see [How to make common changes](how-to.md).

## Store boundaries

Stores are client-side state containers, not service clients.

- `useAdvisorStore` owns the active workspace's advisor values and navigation state. Its `hydrateWorkspace` action loads a saved advisor draft. Components read and update this store directly.
- `useArchitectureStore` owns selected architecture options. It is separate because architecture editing and the visual diagram have their own state lifecycle.
- `useDarkFactoryStore` owns factory workflow inputs, stage state, and persisted snapshot hydration. `darkFactorySnapshot()` selects the serializable state to save.
- `useModelSettingsStore` owns the selected provider and integration overrides, plus settings-panel state. Secrets in this store are browser memory values and are sent only with requests that use them. For keys saved to the account it holds only their names; `services/saved-keys.ts` keeps the encrypted values.

When adding a state field, update the relevant store type and initial state, then check snapshot serialization and hydration. If it must survive reloads, add it to the persistence projection instead of serializing the entire store. Avoid storing derived metrics when they can be recomputed from source values.

## Service responsibilities

### Domain calculations

`calculations.ts`, `architecture-gap.ts`, `adrs.ts`, `business-case-catalog.ts`, and `journey-state.ts` contain deterministic transformations. Keep these functions independent of React, browser storage, and network access. Their input and output types make them straightforward to call from UI and test with Node's test runner.

### AI providers

`provider-config.ts` computes safe provider readiness metadata. `chat-provider.ts` resolves a chat request. `decision-model.ts` constructs the Microsoft Decision-1 call or TypeSafe client. `typesafe-advisor.ts` and `typesafe-opportunities.ts` build integration-specific inputs and interpret results. Route handlers decide which operation to run and provide request-scoped credentials.

For any new provider or endpoint override, keep destination and credential resolution paired. Do not reuse a server key with a browser-selected URL. Keep response parsing and error handling in the service that owns the provider protocol.

### Memory, graph, research, and traces

- `advisor-memory.ts` owns Mem0 project readiness, search, recent-memory listing, and writes. It derives the remote user scope from the Auth0 account.
- `enterprise-context-graph.ts` owns graph provider configuration, MCP calls, direct database queries, response normalization, and optional retrieval of a matching public documentation page.
- `organization-research.ts` owns public organization search and evidence selection.
- `observability.ts` owns provider selection and trace/usage emission. Callers pass operation names and safe attributes through `observe` or `observeRequest`.

Provider adapters should return application types, not SDK response shapes, across service boundaries. Keep credentials out of those return values.

## Workspace persistence details

The client sends a UUID-like workspace label. The route validates its shape and the experience kind. `accountScope()` combines that label and kind with the current Auth0 subject to derive account-owned IDs. It never accepts an owner ID from the body or query string.

`WorkspacePersistence` writes an account-prefixed local snapshot as soon as state changes. It marks remote synchronization pending and debounces the database write. On load, it hydrates a local draft and checks remote storage. `DarkFactoryPersistence` follows the same local-first approach for its factory snapshot. Conversation components maintain local thread state and synchronize through the chat route when remote persistence is available.

`workspace-snapshots.ts` stores the snapshot as one JSON document in `workspaces` and appends journey steps and AI runs to `workspace_events`. When changing the snapshot shape, update the client serialization and hydration path; no migration is needed. For other schema changes, follow the rules in [Database schema](architecture.md#database-schema).

## API route conventions

1. Parse and bound strings and arrays before use. Reject malformed required values with `400`.
2. Use the server session as the source of identity. Scope resource access in service calls using `accountScope`.
3. Select provider credentials and destinations together. A client may use its own session key with its own endpoint. A server key may go only to its configured endpoint.
4. Return JSON with a status that distinguishes invalid input, unavailable configuration, and provider failure.
5. Do not include secrets, authorization headers, raw credential-bearing URLs, or complete private prompts in error responses.
6. Use `runtime = 'nodejs'` for handlers that depend on Node-only SDKs or database drivers.

## Tests and source of truth

Tests use `node:test` with TypeScript type stripping. Test deterministic services directly where possible. Existing tests show expected normalization and fallback behavior for journey state, chat provider resolution, conversation histories, themes, ADR rows, and graph parsing.

The source of truth for runtime behavior is implementation code. `.env.example` is the source for environment variable names intended for local configuration, and CI uses dummy Auth0 values only for build-time initialization. SQL files are the source of truth for database schema history. The JSON recommendation contract in `docs/contracts` describes the public shape expected from the recommendation workflow.

Useful checks are listed in [AGENTS.md](../AGENTS.md). Run focused tests while changing a service and run the project checks before reporting a change as verified.
